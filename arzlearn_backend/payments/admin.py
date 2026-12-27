from django.contrib import admin

from .models import Payment


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = ('user', 'kind', 'amount', 'paid', 'ref_id', 'created_at')
    list_filter = ('paid', 'kind')
    readonly_fields = [f.name for f in Payment._meta.fields]
