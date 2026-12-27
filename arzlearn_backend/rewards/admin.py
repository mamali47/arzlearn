from django.contrib import admin

from .models import Badge, Question, Quiz, QuizAttempt, RetakeCredit, RewardRule, XPEvent


class QuestionInline(admin.StackedInline):
    model = Question
    extra = 1


@admin.register(Quiz)
class QuizAdmin(admin.ModelAdmin):
    list_display = ('title', 'pass_percent', 'is_active')
    inlines = [QuestionInline]


@admin.register(RewardRule)
class RuleAdmin(admin.ModelAdmin):
    list_display = ('__str__', 'xp', 'daily_limit')
    list_editable = ('xp', 'daily_limit')


@admin.register(Badge)
class BadgeAdmin(admin.ModelAdmin):
    list_display = ('name', 'required_xp')
    filter_horizontal = ('users',)


@admin.register(XPEvent)
class XPAdmin(admin.ModelAdmin):
    list_display = ('user', 'kind', 'amount', 'created_at')


@admin.register(QuizAttempt)
class AttemptAdmin(admin.ModelAdmin):
    list_display = ('user', 'quiz', 'score', 'saved', 'created_at')


@admin.register(RetakeCredit)
class CreditAdmin(admin.ModelAdmin):
    list_display = ('user', 'quiz', 'remaining')
    autocomplete_fields = ('user',)
