from rest_framework import serializers
from .models import Member, Item, Transaction, LmsUser


class MemberSerializer(serializers.ModelSerializer):
    """Serializer for library membership records."""

    class Meta:
        model = Member
        fields = [
            'id', 'membership_id', 'first_name', 'last_name',
            'contact_name', 'contact_address', 'contact_phone',
            'aadhar_card_no', 'term', 'start_date', 'end_date',
            'status', 'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'membership_id', 'created_at', 'updated_at']


class ItemSerializer(serializers.ModelSerializer):
    """Serializer for book/movie catalog entries."""

    class Meta:
        model = Item
        fields = [
            'id', 'serial_no', 'title', 'creator', 'category',
            'type', 'status', 'cost', 'procurement_date',
            'quantity', 'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'serial_no', 'created_at', 'updated_at']


class TransactionSerializer(serializers.ModelSerializer):
    """Serializer for issue/return/fine transactions."""

    item_title = serializers.CharField(source='item.title', read_only=True)
    item_serial_no = serializers.CharField(source='item.serial_no', read_only=True)
    member_name = serializers.SerializerMethodField()
    member_membership_id = serializers.CharField(
        source='member.membership_id', read_only=True
    )

    class Meta:
        model = Transaction
        fields = [
            'id', 'item', 'item_title', 'item_serial_no',
            'member', 'member_name', 'member_membership_id',
            'issue_date', 'return_date', 'actual_return_date',
            'fine_calculated', 'fine_paid', 'remarks', 'status',
            'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'fine_calculated', 'created_at', 'updated_at']

    def get_member_name(self, obj):
        return f'{obj.member.first_name} {obj.member.last_name}'


class IssueBookSerializer(serializers.Serializer):
    """Serializer for the book issue action."""

    item_id = serializers.IntegerField()
    member_id = serializers.IntegerField()
    issue_date = serializers.DateField()
    return_date = serializers.DateField()
    remarks = serializers.CharField(required=False, allow_blank=True, default='')

    def validate(self, data):
        # Verify item exists and is available
        try:
            item = Item.objects.get(id=data['item_id'])
        except Item.DoesNotExist:
            raise serializers.ValidationError({'item_id': 'Item not found.'})
        if item.status != 'Available':
            raise serializers.ValidationError(
                {'item_id': 'This item is currently issued and not available.'}
            )

        # Verify member exists and is active
        try:
            member = Member.objects.get(id=data['member_id'])
        except Member.DoesNotExist:
            raise serializers.ValidationError({'member_id': 'Member not found.'})
        if member.status != 'Active':
            raise serializers.ValidationError(
                {'member_id': 'This membership is inactive.'}
            )

        # Validate dates
        if data['return_date'] <= data['issue_date']:
            raise serializers.ValidationError(
                {'return_date': 'Return date must be after issue date.'}
            )

        data['_item'] = item
        data['_member'] = member
        return data


class ReturnBookSerializer(serializers.Serializer):
    """Serializer for the book return action."""

    transaction_id = serializers.IntegerField()
    actual_return_date = serializers.DateField()
    remarks = serializers.CharField(required=False, allow_blank=True, default='')

    def validate(self, data):
        try:
            transaction = Transaction.objects.get(id=data['transaction_id'])
        except Transaction.DoesNotExist:
            raise serializers.ValidationError(
                {'transaction_id': 'Transaction not found.'}
            )
        if transaction.status != 'Issued':
            raise serializers.ValidationError(
                {'transaction_id': 'This transaction is not an active issue.'}
            )
        data['_transaction'] = transaction
        return data


class PayFineSerializer(serializers.Serializer):
    """Serializer for the fine payment action."""

    transaction_id = serializers.IntegerField()
    fine_paid = serializers.BooleanField()

    def validate(self, data):
        try:
            transaction = Transaction.objects.get(id=data['transaction_id'])
        except Transaction.DoesNotExist:
            raise serializers.ValidationError(
                {'transaction_id': 'Transaction not found.'}
            )
        if transaction.fine_calculated <= 0:
            raise serializers.ValidationError(
                {'transaction_id': 'No outstanding fine on this transaction.'}
            )
        data['_transaction'] = transaction
        return data


class LmsUserSerializer(serializers.ModelSerializer):
    """Serializer for application users."""

    class Meta:
        model = LmsUser
        fields = ['id', 'username', 'name', 'is_admin', 'is_active', 'created_at']
        read_only_fields = ['id', 'created_at']
        extra_kwargs = {'password': {'write_only': True}}


class LoginSerializer(serializers.Serializer):
    """Serializer for login credentials."""

    username = serializers.CharField()
    password = serializers.CharField()
