import logging
import os
from datetime import timedelta

import requests
from django.conf import settings
from django.db import transaction
from django.http import HttpResponseRedirect
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from extras.models import Book, BookAccess
from rewards.models import Quiz, RetakeCredit
from tools.models import Subscription

from .models import Payment

logger = logging.getLogger(__name__)
PRICES = {'journal': 249000, 'retake': 30000}  # تومان


def _host():
    sandbox = os.environ.get('ZARINPAL_SANDBOX', 'False') == 'True'
    return 'https://sandbox.zarinpal.com' if sandbox else 'https://payment.zarinpal.com'


def _zarinpal(path, body):
    body['merchant_id'] = os.environ.get('ZARINPAL_MERCHANT_ID', '')
    response = requests.post(f'{_host()}/pg/v4/payment/{path}.json', json=body, timeout=(10, 20))
    data = response.json().get('data')
    return data if isinstance(data, dict) else {}


class StartPaymentView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        if not os.environ.get('ZARINPAL_MERCHANT_ID'):
            return Response({'detail': 'پرداخت آنلاین به‌زودی فعال می‌شود.'}, status=503)
        kind = request.data.get('kind')
        try:
            object_id = int(request.data.get('id') or 0)
        except (TypeError, ValueError):
            return Response({'detail': 'درخواست نامعتبر است.'}, status=400)
        # مبلغ فقط از سرور خوانده می‌شود
        if kind == 'book':
            book = get_object_or_404(Book, pk=object_id, is_active=True, price__gt=0)
            if BookAccess.objects.filter(user=request.user, book=book).exists():
                return Response({'detail': 'این کتاب را قبلاً خریده‌اید.'}, status=400)
            amount = book.price
        elif kind in PRICES:
            if kind == 'retake':
                get_object_or_404(Quiz, pk=object_id, is_active=True)
            amount = PRICES[kind]
        else:
            return Response({'detail': 'درخواست نامعتبر است.'}, status=400)
        try:
            data = _zarinpal('request', {
                'amount': amount * 10, 'currency': 'IRR', 'description': f'ارزلرن - {kind}',
                'callback_url': settings.BACKEND_BASE_URL.rstrip('/') + '/api/payments/callback/',
            })
        except (requests.RequestException, ValueError) as exc:
            logger.error('زرین‌پال در دسترس نیست: %s', exc)
            data = {}
        if data.get('code') != 100:
            return Response({'detail': 'اتصال به درگاه ناموفق بود.'}, status=502)
        Payment.objects.create(user=request.user, kind=kind, object_id=object_id,
                               amount=amount, authority=data['authority'])
        return Response({'url': f"{_host()}/pg/StartPay/{data['authority']}"})


def _fulfill(payment):
    user = payment.user
    if payment.kind == 'journal':
        today = timezone.localdate()
        sub, _ = Subscription.objects.get_or_create(user=user, defaults={'active_until': today})
        sub.active_until = max(sub.active_until, today) + timedelta(days=30)
        sub.save()
    elif payment.kind == 'retake':
        credit, _ = RetakeCredit.objects.get_or_create(
            user=user, quiz_id=payment.object_id, defaults={'remaining': 0})
        credit.remaining += 1
        credit.save()
    else:
        BookAccess.objects.get_or_create(user=user, book_id=payment.object_id)


class CallbackView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]

    def get(self, request):
        payment = Payment.objects.filter(authority=request.GET.get('Authority', '')).first()
        status, ref = 'failed', ''
        if payment and (payment.paid or request.GET.get('Status') == 'OK'):
            try:
                with transaction.atomic():
                    # قفل ردیف تا یک پرداخت دو بار تحویل نشود
                    payment = Payment.objects.select_for_update().get(pk=payment.pk)
                    if not payment.paid:
                        data = _zarinpal('verify', {'amount': payment.amount * 10, 'authority': payment.authority})
                        if data.get('code') in (100, 101):
                            _fulfill(payment)
                            payment.paid, payment.ref_id = True, str(data.get('ref_id', ''))
                            payment.save()
                if payment.paid:
                    status, ref = 'ok', payment.ref_id
            except (requests.RequestException, ValueError) as exc:
                logger.error('تأیید پرداخت %s ناموفق: %s', payment.pk, exc)
                status = 'pending'
        base = settings.FRONTEND_BASE_URL.rstrip('/')
        return HttpResponseRedirect(f'{base}/payment-result?status={status}&ref={ref}')
