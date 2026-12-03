"""opportunities

Revision ID: 0007
Revises: 0006
"""
from alembic import op
import sqlalchemy as sa


revision = '0007'
down_revision = '0006'
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        'opportunities',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('slug', sa.String(length=160), nullable=False),
        sa.Column('title', sa.String(length=250), nullable=False),
        sa.Column('organiser', sa.String(length=200), nullable=False),
        sa.Column('category', sa.String(length=30), nullable=False),
        sa.Column('summary', sa.Text(), nullable=True),
        sa.Column('who_can_apply', sa.Text(), nullable=True),
        sa.Column('apply_url', sa.String(length=500), nullable=True),
        sa.Column('location', sa.String(length=80), nullable=True),
        sa.Column('deadline', sa.Date(), nullable=True),
        sa.Column('verified_at', sa.Date(), nullable=True),
        sa.Column('verified_by', sa.String(length=120), nullable=True),
        sa.Column('review_status', sa.String(length=20), server_default='unreviewed', nullable=False),
        sa.Column('is_active', sa.Boolean(), server_default='true', nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('slug'),
    )
    op.create_index(op.f('ix_opportunities_category'), 'opportunities', ['category'], unique=False)


def downgrade() -> None:
    op.drop_index(op.f('ix_opportunities_category'), table_name='opportunities')
    op.drop_table('opportunities')
