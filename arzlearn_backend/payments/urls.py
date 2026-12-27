from django.urls import path

from . import views

urlpatterns = [
    path('start/', views.StartPaymentView.as_view()),
    path('callback/', views.CallbackView.as_view()),
]
