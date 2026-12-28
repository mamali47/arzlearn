from datetime import datetime, time, timedelta

import jdatetime
from django.contrib.auth import get_user_model
from django.db import transaction
from django.db.models import Q, Sum
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import ActivityClock, Badge, Quiz, QuizAttempt, RetakeCredit, RewardRule, XPEvent
from .services import award


class ProfileView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        xp = XPEvent.objects.filter(user=request.user).aggregate(s=Sum('amount'))['s'] or 0
        level = int((xp / 100) ** 0.5) + 1
        earned = set(Badge.objects.filter(Q(required_xp__lte=xp) | Q(users=request.user)).values_list('pk', flat=True))
        attempts = QuizAttempt.objects.filter(user=request.user, saved=True).select_related('quiz').order_by('-created_at')
        today = timezone.localtime().replace(hour=0, minute=0, second=0, microsecond=0)
        missions = []
        for rule in RewardRule.objects.filter(xp__gt=0).order_by('pk'):
            events = XPEvent.objects.filter(user=request.user, kind=rule.kind)
            missions.append({
                'kind': rule.kind, 'xp': rule.xp, 'limit': rule.daily_limit,
                'done': events.filter(created_at__gte=today).count(),
            })
        return Response({
            'missions': missions,
            'name': request.user.get_public_name(), 'xp': xp, 'level': level,
            'next_level_xp': level ** 2 * 100,
            'badges': [{
                'id': b.pk, 'name': b.name, 'description': b.description, 'earned': b.pk in earned,
                'icon': request.build_absolute_uri(b.icon.url) if b.icon else None,
            } for b in Badge.objects.all()],
            'quizzes': [{'id': a.pk, 'title': a.quiz.title, 'score': a.score} for a in attempts],
        })


class LeaderboardView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        first = jdatetime.date.fromgregorian(date=timezone.localdate()).replace(day=1).togregorian()
        start = timezone.make_aware(datetime.combine(first, time.min))
        rows = list(XPEvent.objects.filter(created_at__gte=start, user__is_staff=False)
                    .values('user').annotate(xp=Sum('amount')).order_by('-xp')[:20])
        users = get_user_model().objects.in_bulk([r['user'] for r in rows])
        return Response([{'name': users[r['user']].get_public_name(), 'xp': r['xp']} for r in rows])


class PingView(APIView):
    """فرانت هر دقیقه صدا می‌زند؛ زمان را سرور می‌سنجد."""

    permission_classes = [IsAuthenticated]

    def post(self, request):
        now = timezone.now()
        with transaction.atomic():
            clock, created = ActivityClock.objects.select_for_update().get_or_create(
                user=request.user, defaults={'last_ping': now})
            if created or now - clock.last_ping < timedelta(seconds=55):
                return Response(status=204)
            clock.last_ping = now
            clock.minutes += 1
            clock.save()
        if clock.minutes % 5 == 0:
            award(request.user, 'time', clock.minutes // 5)
        return Response(status=204)


class QuizListView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        return Response(list(Quiz.objects.filter(is_active=True).values('id', 'title', 'description')))


class QuizView(APIView):
    permission_classes = [IsAuthenticated]

    def _quiz(self, pk):
        return get_object_or_404(Quiz, pk=pk, is_active=True)

    def _allowed(self, user, quiz):
        return (not QuizAttempt.objects.filter(user=user, quiz=quiz).exists()
                or RetakeCredit.objects.filter(user=user, quiz=quiz, remaining__gt=0).exists())

    def get(self, request, pk):
        quiz = self._quiz(pk)
        allowed = self._allowed(request.user, quiz)
        questions = [{'id': q.pk, 'text': q.text, 'choices': [q.choice1, q.choice2, q.choice3, q.choice4]}
                     for q in quiz.questions.all()] if allowed else []
        return Response({'title': quiz.title, 'allowed': allowed, 'questions': questions})

    def post(self, request, pk):
        quiz = self._quiz(pk)
        answers = request.data.get('answers')
        questions = list(quiz.questions.all())
        if not questions or not isinstance(answers, dict):
            return Response({'detail': 'پاسخ نامعتبر است.'}, status=400)
        with transaction.atomic():
            get_user_model().objects.select_for_update().get(pk=request.user.pk)
            if not self._allowed(request.user, quiz):
                return Response({'detail': 'آزمون مجدد نیاز به پرداخت دارد.'}, status=403)
            if QuizAttempt.objects.filter(user=request.user, quiz=quiz).exists():
                credit = RetakeCredit.objects.get(user=request.user, quiz=quiz)
                credit.remaining -= 1
                credit.save()
            right = sum(str(answers.get(str(q.pk))) == str(q.correct) for q in questions)
            score = round(right * 100 / len(questions))
            attempt = QuizAttempt.objects.create(user=request.user, quiz=quiz, score=score)
        passed = score >= quiz.pass_percent
        if passed:
            award(request.user, 'quiz', quiz.pk)
        return Response({'attempt': attempt.pk, 'score': score, 'passed': passed})


class SaveAttemptView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        attempt = get_object_or_404(QuizAttempt, pk=pk, user=request.user)
        attempt.saved = True
        attempt.save(update_fields=['saved'])
        return Response(status=204)
