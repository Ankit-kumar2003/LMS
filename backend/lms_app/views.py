from rest_framework import viewsets, status, filters
from rest_framework.decorators import action, api_view
from rest_framework.response import Response
from django.db.models import Q, Sum
from datetime import date

from .models import Member, Item, Transaction, LmsUser
from .serializers import (
    MemberSerializer, ItemSerializer, TransactionSerializer,
    LmsUserSerializer, IssueBookSerializer, ReturnBookSerializer,
    PayFineSerializer, LoginSerializer,
)


# ─── Member CRUD ──────────────────────────────────────────────────

class MemberViewSet(viewsets.ModelViewSet):
    """Full CRUD for library members."""
    queryset = Member.objects.all()
    serializer_class = MemberSerializer
    filter_backends = [filters.SearchFilter]
    search_fields = ['first_name', 'last_name', 'membership_id', 'aadhar_card_no']


# ─── Item (Book/Movie) CRUD ──────────────────────────────────────

class ItemViewSet(viewsets.ModelViewSet):
    """Full CRUD for books and movies with search and availability filtering."""
    queryset = Item.objects.all()
    serializer_class = ItemSerializer
    filter_backends = [filters.SearchFilter]
    search_fields = ['title', 'creator', 'serial_no', 'category']

    def get_queryset(self):
        """Support filtering by type, category, status, title, and creator."""
        qs = super().get_queryset()
        params = self.request.query_params

        item_type = params.get('type')
        if item_type:
            qs = qs.filter(type=item_type)

        category = params.get('category')
        if category:
            qs = qs.filter(category=category)

        item_status = params.get('status')
        if item_status:
            qs = qs.filter(status=item_status)

        title = params.get('title')
        if title:
            qs = qs.filter(title__icontains=title)

        creator = params.get('creator')
        if creator:
            qs = qs.filter(creator__icontains=creator)

        return qs

    @action(detail=False, methods=['get'], url_path='available')
    def available(self, request):
        """Return only available items for lending."""
        qs = self.get_queryset().filter(status='Available')
        serializer = self.get_serializer(qs, many=True)
        return Response(serializer.data)


# ─── Transaction ViewSet ─────────────────────────────────────────

class TransactionViewSet(viewsets.ModelViewSet):
    """CRUD + custom actions for issue, return, and fine operations."""
    queryset = Transaction.objects.select_related('item', 'member').all()
    serializer_class = TransactionSerializer

    def get_queryset(self):
        """Support filtering by status and member."""
        qs = super().get_queryset()
        params = self.request.query_params

        tx_status = params.get('status')
        if tx_status:
            qs = qs.filter(status=tx_status)

        member_id = params.get('member_id')
        if member_id:
            qs = qs.filter(member_id=member_id)

        return qs

    @action(detail=False, methods=['post'], url_path='issue')
    def issue_book(self, request):
        """Issue a book/movie to a member."""
        serializer = IssueBookSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        item = serializer.validated_data['_item']
        member = serializer.validated_data['_member']

        # Create the transaction
        transaction = Transaction.objects.create(
            item=item,
            member=member,
            issue_date=serializer.validated_data['issue_date'],
            return_date=serializer.validated_data['return_date'],
            remarks=serializer.validated_data.get('remarks', ''),
            status='Issued',
        )

        # Mark item as Issued
        item.status = 'Issued'
        item.save()

        return Response(
            TransactionSerializer(transaction).data,
            status=status.HTTP_201_CREATED,
        )

    @action(detail=False, methods=['post'], url_path='return')
    def return_book(self, request):
        """Return a previously issued book/movie."""
        serializer = ReturnBookSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        transaction = serializer.validated_data['_transaction']
        transaction.actual_return_date = serializer.validated_data['actual_return_date']
        transaction.remarks = serializer.validated_data.get('remarks', transaction.remarks)
        transaction.status = 'Returned'
        transaction.save()  # This triggers auto fine calculation in model

        # Mark item as Available again
        transaction.item.status = 'Available'
        transaction.item.save()

        return Response(TransactionSerializer(transaction).data)

    @action(detail=False, methods=['post'], url_path='pay-fine')
    def pay_fine(self, request):
        """Mark a fine as paid."""
        serializer = PayFineSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        transaction = serializer.validated_data['_transaction']
        transaction.fine_paid = serializer.validated_data['fine_paid']
        transaction.save()

        return Response(TransactionSerializer(transaction).data)

    @action(detail=False, methods=['get'], url_path='active-issues')
    def active_issues(self, request):
        """Return all currently issued (not returned) transactions."""
        qs = self.get_queryset().filter(status='Issued')
        serializer = self.get_serializer(qs, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'], url_path='overdue')
    def overdue_returns(self, request):
        """Return all issued transactions past their return date."""
        today = date.today()
        qs = self.get_queryset().filter(status='Issued', return_date__lt=today)
        serializer = self.get_serializer(qs, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'], url_path='requests')
    def issue_requests(self, request):
        """Return all pending issue requests."""
        qs = self.get_queryset().filter(status='Request')
        serializer = self.get_serializer(qs, many=True)
        return Response(serializer.data)


# ─── User Management ViewSet ─────────────────────────────────────

class LmsUserViewSet(viewsets.ModelViewSet):
    """CRUD for application users (admin panel)."""
    queryset = LmsUser.objects.all()
    serializer_class = LmsUserSerializer


# ─── Authentication Views ────────────────────────────────────────

@api_view(['POST'])
def login_view(request):
    """Authenticate a user and return their profile."""
    serializer = LoginSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)

    username = serializer.validated_data['username']
    password = serializer.validated_data['password']

    try:
        user = LmsUser.objects.get(username=username)
    except LmsUser.DoesNotExist:
        return Response(
            {'error': 'Invalid credentials.'},
            status=status.HTTP_401_UNAUTHORIZED,
        )

    if user.password != password:
        return Response(
            {'error': 'Invalid credentials.'},
            status=status.HTTP_401_UNAUTHORIZED,
        )

    if not user.is_active:
        return Response(
            {'error': 'This account is inactive.'},
            status=status.HTTP_403_FORBIDDEN,
        )

    return Response({
        'id': user.id,
        'username': user.username,
        'name': user.name,
        'is_admin': user.is_admin,
    })


@api_view(['GET'])
def dashboard_stats(request):
    """Return summary counts for the dashboard cards."""
    total_books = Item.objects.filter(type='Book').count()
    total_movies = Item.objects.filter(type='Movie').count()
    total_members = Member.objects.filter(status='Active').count()
    active_issues = Transaction.objects.filter(status='Issued').count()
    overdue_count = Transaction.objects.filter(
        status='Issued', return_date__lt=date.today()
    ).count()
    pending_fines = Transaction.objects.filter(
        fine_calculated__gt=0, fine_paid=False
    ).aggregate(total=Sum('fine_calculated'))['total'] or 0

    # Category-wise breakdown
    categories = {}
    for cat_code, cat_name in Item.CATEGORY_CHOICES:
        categories[cat_code] = {
            'books': Item.objects.filter(category=cat_code, type='Book').count(),
            'movies': Item.objects.filter(category=cat_code, type='Movie').count(),
        }

    return Response({
        'total_books': total_books,
        'total_movies': total_movies,
        'total_members': total_members,
        'active_issues': active_issues,
        'overdue_count': overdue_count,
        'pending_fines': float(pending_fines),
        'categories': categories,
    })
