from rest_framework import generics, permissions, serializers

from .models import Term


class TermSerializer(serializers.ModelSerializer):
    class Meta:
        model = Term
        fields = ('id', 'title', 'english', 'definition')


class TermListAPIView(generics.ListAPIView):
    queryset = Term.objects.filter(is_active=True)
    serializer_class = TermSerializer
    permission_classes = [permissions.AllowAny]
    pagination_class = None
