from django.contrib import admin

from .models import Book, BookAccess, Wallet, WhaleTransfer


@admin.register(Wallet)
class WalletAdmin(admin.ModelAdmin):
    list_display = ('label', 'chain', 'address', 'is_active')


@admin.register(WhaleTransfer)
class TransferAdmin(admin.ModelAdmin):
    list_display = ('wallet', 'asset', 'incoming', 'usd', 'time')


@admin.register(Book)
class BookAdmin(admin.ModelAdmin):
    list_display = ('title', 'price', 'is_active')


@admin.register(BookAccess)
class AccessAdmin(admin.ModelAdmin):
    list_display = ('user', 'book')
    autocomplete_fields = ('user',)
