from django.urls import path

from .views import PriceDetailAPIView, PriceListAPIView

app_name = 'prices'

urlpatterns = [
    path('', PriceListAPIView.as_view(), name='price-list'),
    path('<slug:slug>/', PriceDetailAPIView.as_view(), name='price-detail'),
]
