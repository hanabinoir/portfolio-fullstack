from rest_framework import serializers


class AdminUserSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    username = serializers.CharField()
    email = serializers.EmailField(allow_blank=True)
    is_staff = serializers.BooleanField()
    is_superuser = serializers.BooleanField()


class SessionResponseSerializer(serializers.Serializer):
    authenticated = serializers.BooleanField()
    user = AdminUserSerializer(allow_null=True)


class LoginRequestSerializer(serializers.Serializer):
    username = serializers.CharField()
    password = serializers.CharField(write_only=True)


class ErrorDetailSerializer(serializers.Serializer):
    detail = serializers.CharField()