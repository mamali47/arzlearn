from rest_framework import serializers

from .models import Price


class PriceSerializer(serializers.ModelSerializer):
    is_positive_change = serializers.BooleanField(read_only=True)

    class Meta:
        model = Price
        fields = (
            'slug', 'symbol', 'name_fa', 'image_url', 'price_value', 'change_percent',
            'is_positive_change', 'market_cap', 'volume_24h', 'rank',
            'is_featured', 'home_order', 'updated_at',
        )


class PriceDetailSerializer(PriceSerializer):
    class Meta(PriceSerializer.Meta):
        fields = PriceSerializer.Meta.fields + ('description', 'sparkline')
