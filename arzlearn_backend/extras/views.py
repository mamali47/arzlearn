from django.http import FileResponse, Http404
from django.shortcuts import get_object_or_404
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Book, BookAccess, WhaleTransfer


class WhaleListView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        items = WhaleTransfer.objects.filter(wallet__is_active=True).select_related('wallet')[:100]
        return Response([{
            'id': t.pk, 'wallet': t.wallet.label, 'chain': t.wallet.chain, 'tx': t.tx, 'asset': t.asset,
            'incoming': t.incoming, 'amount': float(t.amount), 'usd': float(t.usd), 'time': t.time,
        } for t in items])


class BookListView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        owned = set()
        if request.user.is_authenticated:
            owned = set(BookAccess.objects.filter(user=request.user).values_list('book_id', flat=True))
        return Response([{
            'id': b.pk, 'title': b.title, 'description': b.description, 'price': b.price,
            'cover': request.build_absolute_uri(b.cover.url) if b.cover else None,
            'owned': b.price == 0 or b.pk in owned,
        } for b in Book.objects.filter(is_active=True)])


class BookDownloadView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, pk):
        book = get_object_or_404(Book, pk=pk)
        bought = BookAccess.objects.filter(user=request.user, book=book).exists()
        # خریدار حتی بعد از غیرفعال شدن کتاب دسترسی دارد
        if not (bought or (book.price == 0 and book.is_active)):
            raise Http404
        try:
            return FileResponse(book.pdf.open('rb'), as_attachment=True, filename=f'book-{book.pk}.pdf')
        except FileNotFoundError:
            raise Http404
