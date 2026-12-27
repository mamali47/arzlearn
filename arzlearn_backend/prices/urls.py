from django.urls import path

from .views import MarketAPIView, PriceDetailAPIView, PriceListAPIView, WatchlistAPIView

app_name = 'prices'

urlpatterns = [
    path('', PriceListAPIView.as_view(), name='price-list'),
    path('market/overview/', MarketAPIView.as_view()),
    path('user/watchlist/', WatchlistAPIView.as_view()),
    path('<slug:slug>/', PriceDetailAPIView.as_view(), name='price-detail'),
]
