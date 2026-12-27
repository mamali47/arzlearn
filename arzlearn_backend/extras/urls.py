from django.urls import path

from . import views

urlpatterns = [
    path('whales/', views.WhaleListView.as_view()),
    path('books/', views.BookListView.as_view()),
    path('books/<int:pk>/download/', views.BookDownloadView.as_view()),
]
