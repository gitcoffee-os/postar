/**
 * Copyright (c) 2025-2099 GitCoffee All Rights Reserved.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
import { publish } from '@gitcoffee-os/postbot-media';
import { createTabsForPlatformsWithScript } from '~/tabs';
import { preparePublishData } from '@gitcoffee-os/postbot-content-transform';
import { getMetaInfoList } from '../meta';

export { publish };

export const getPlatformMetaInfoList = () => {
  return getMetaInfoList();
};

export const windowPublish = async (data: any) => {
    if (!data?.platforms) {
        return;
    }
    if (data?.platforms.length === 0) {
        return;
    }

    // PostBot 内容适配层：在发布前识别 Markdown/HTML/文本，按平台画像渲染，
    // 结果附加到 platform.prepared，原始 data.data 保持不变。
    const prepared = await preparePublishData(data, {
      enabled: true,
    }).catch((err) => {
      console.warn('[content-transform] 适配失败，降级为原始内容', err);
      return data;
    });

    // 必须返回 Promise：调用方 await 后才能捕获异步 rejection（如 Electron 缺 chrome.tabs.create），
    // 否则异常逃逸 → collector 永不交付 AUTOPUBLISH_RESULT → engine 干等到超时
    return createTabsForPlatformsWithScript(prepared);
}
