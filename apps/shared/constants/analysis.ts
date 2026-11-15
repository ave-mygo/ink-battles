import type { PublicUploadLimits } from "../types/common/public-config";

/**
 * 读取账号档位的单次文章字数上限；有消费记录的登录账号不受档位上限限制。
 * 调用余额（包括注册赠送）不代表付费身份，全站硬上限由提交接口另行校验。
 * @param limits - 后台配置的游客及普通用户字数限制
 * @param isAuthenticated - 是否已登录
 * @param hasConsumption - 是否存在实际消费记录
 * @returns 字数上限；null 表示无档位上限
 */
export function getAnalysisArticleLimit(limits: PublicUploadLimits | null | undefined, isAuthenticated: boolean, hasConsumption: boolean): number | null {
	if (isAuthenticated && hasConsumption)
		return null;
	return (isAuthenticated ? limits?.loggedPerRequestChars : limits?.guestPerRequestChars) ?? 60_000;
}
