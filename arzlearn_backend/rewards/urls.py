from django.urls import path

from . import views

urlpatterns = [
    path('profile/', views.ProfileView.as_view()),
    path('leaderboard/', views.LeaderboardView.as_view()),
    path('ping/', views.PingView.as_view()),
    path('quizzes/', views.QuizListView.as_view()),
    path('quizzes/<int:pk>/', views.QuizView.as_view()),
    path('attempts/<int:pk>/save/', views.SaveAttemptView.as_view()),
]
