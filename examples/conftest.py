import pytest
from core.tenancy.context import tenant_context
from core.tenancy.models import Membership, Tenant
from django.conf import settings


@pytest.fixture
def make_tenant(db):
    def make(slug="riverside", **extra):
        return Tenant.objects.create(
            name=extra.pop("name", slug.title()), slug=slug, **extra
        )

    return make


@pytest.fixture
def tenant_a(make_tenant):
    return make_tenant("riverside", name="Riverside Rowing Club")


@pytest.fixture
def make_user(db, django_user_model):
    def make(email="member@example.org", **extra):
        return django_user_model.objects.create_user(
            email=email, password="correct horse battery", **extra
        )

    return make


class TestIsolation:
    """Tenants never see each other's rows.

    def not_a_function(): this is inside a docstring, so it gets no light
    """

    limit = 3

    def test_starts_empty(self, tenant_a):
        # A new tenant has no members yet.
        with tenant_context(tenant_a):
            assert Membership.objects.count() == 0

    @pytest.mark.parametrize("count", [1, 2, 3])
    def test_within_limit(self, tenant_a, make_user, count):
        for number in range(count):
            user = make_user(email=f"member{number}@example.org")
            Membership.objects.create(tenant=tenant_a, user=user)

        with tenant_context(tenant_a):
            total = Membership.objects.count()

        assert total == count and total <= self.limit

    async def test_debug_is_off(self):
        if settings.DEBUG is True:
            raise RuntimeError("Turn DEBUG off before running the tests")
