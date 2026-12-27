from django.urls import path

from .views import TermListAPIView

urlpatterns = [path('', TermListAPIView.as_view())]
