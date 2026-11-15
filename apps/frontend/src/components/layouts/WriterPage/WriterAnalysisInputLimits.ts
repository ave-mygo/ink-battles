import { getAnalysisArticleLimit } from "@ink-battles/shared/constants/analysis";
import { USER_LIMITS, UserType } from "@/lib/constants";

interface WriterUploadLimits {
  guestPerRequestChars?: number;
  loggedPerRequestChars?: number;
  guestDailyChars?: number;
}

export function getDynamicUserLimits(uploadLimits: WriterUploadLimits | null | undefined) {
  return {
    ...USER_LIMITS,
    [UserType.GUEST]: {
      ...USER_LIMITS[UserType.GUEST],
      perRequest: getAnalysisArticleLimit(uploadLimits, false, false),
      dailyLimit: uploadLimits?.guestDailyChars ?? USER_LIMITS[UserType.GUEST].dailyLimit,
    },
    [UserType.REGULAR]: {
      ...USER_LIMITS[UserType.REGULAR],
      perRequest: getAnalysisArticleLimit(uploadLimits, true, false),
    },
  };
}
