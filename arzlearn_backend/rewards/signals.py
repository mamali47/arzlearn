from django.db.models.signals import post_save
from django.dispatch import receiver

from comments.models import Comment

from .services import award


@receiver(post_save, sender=Comment)
def reward_comment(sender, instance, **kwargs):
    if instance.is_approved:
        award(instance.user, 'comment', instance.pk)
