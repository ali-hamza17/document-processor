from datetime import datetime, timedelta, timezone
from typing import Annotated

from fastapi import APIRouter, Depends, Query
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.models.usage_event import UsageEvent
from app.models.user import User
from app.api.deps import get_current_user

router = APIRouter(prefix="/usage", tags=["usage"])


@router.get("")
async def get_usage(
    current_user: Annotated[User, Depends(get_current_user)],
    db: AsyncSession = Depends(get_db),
    days: int = Query(30, ge=1, le=365),
):
    since = datetime.now(timezone.utc) - timedelta(days=days)

    # Total counts
    result = await db.execute(
        select(
            func.count().label("total_events"),
            func.sum(UsageEvent.pages_processed).label("total_pages"),
        ).where(
            UsageEvent.organization_id == current_user.organization_id,
            UsageEvent.created_at >= since,
        )
    )
    totals = result.one()

    # Daily breakdown
    daily_result = await db.execute(
        select(
            func.date_trunc("day", UsageEvent.created_at).label("day"),
            func.count().label("events"),
            func.sum(UsageEvent.pages_processed).label("pages"),
        )
        .where(
            UsageEvent.organization_id == current_user.organization_id,
            UsageEvent.created_at >= since,
        )
        .group_by("day")
        .order_by("day")
    )
    daily = daily_result.all()

    return {
        "period_days": days,
        "total_events": totals.total_events or 0,
        "total_pages_processed": int(totals.total_pages or 0),
        "daily": [
            {
                "date": row.day.date().isoformat(),
                "events": row.events,
                "pages": int(row.pages or 0),
            }
            for row in daily
        ],
    }
