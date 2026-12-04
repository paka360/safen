"""opportunity how-to-apply, no-fee flag, new categories

Revision ID: 0008
Revises: 0007
"""
from alembic import op
import sqlalchemy as sa


revision = '0008'
down_revision = '0007'
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column('opportunities', sa.Column('how_to_apply', sa.Text(), nullable=True))
    op.add_column('opportunities', sa.Column('no_fee_confirmed', sa.Boolean(), server_default='false', nullable=False))
    op.execute("UPDATE opportunities SET category = 'grant' WHERE category = 'funding'")


def downgrade() -> None:
    op.drop_column('opportunities', 'no_fee_confirmed')
    op.drop_column('opportunities', 'how_to_apply')
