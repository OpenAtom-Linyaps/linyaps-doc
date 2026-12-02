// SPDX-FileCopyrightText: 2023 UnionTech Software Technology Co., Ltd.
//
// SPDX-License-Identifier: LGPL-3.0-or-later

import { defineConfig, UserConfig } from "vitepress";
import { withI18n } from "vitepress-i18n";
import { sidebar } from "./sidebar";
import { getNav } from "./nav";
import versions from "./versions";
import llmstxt from "vitepress-plugin-llms";
// https://vitepress.dev/reference/site-config

const latest = versions.default;
const config: UserConfig = {
  sitemap: { hostname: "https://linyaps.org.cn" },
  lastUpdated: true,
  metaChunk: true,
  // 排除无需渲染的文件，external下有文件会触发渲染错误
  srcExclude: ["**/external", "**/README.md"],
  // 忽略死链接
  // TODO 有关于manifests的死链接需要处理
  ignoreDeadLinks: [
    (url, source) => {
      // 1.10.x开始的版本只跳过README文件的死链接检查
      if (source.includes("1.10.x")) {
        if (
          source.includes("1.10.x/README.md") ||
          source.includes("1.10.x/README.zh_CN.md")
        ) {
          return true;
        }
        return false;
      }
      if (source.endsWith("README.md")) {
        console.log("ignoreDeadLinks", source);
        return true;
      }
      if (source.endsWith("README.zh_CN.md")) {
        console.log("ignoreDeadLinks", source);
        return true;
      }
      if (url.endsWith("/manifests")) {
        console.log("ignoreDeadLinks", source);
        return true;
      }
      return false;
    },
  ],
  // 给 AI agent 的文档索引：生成 /llms.txt 与每页的 .md 副本。
  // domain 用于生成绝对链接，客户端靠 URL 里的 /en/、/guide/<版本>/ 前缀区分语言和版本。
  vite: {
    plugins: [
      llmstxt({
        domain: "https://linyaps.org.cn",
        // 首页 hero 里的 title 含 HTML（logo），直接取会写进 llms.txt 首行，显式指定纯文本
        title: "如意玲珑（Linyaps）文档",
        description:
          "如意玲珑是 Linux 跨发行版的软件包管理与分发工具集。文档覆盖安装、构建、调试、发布与命令行参考，提供中英双语及 1.5.x 起的各历史版本。",
        details: "目录按侧边栏分组，每页另有 Markdown 副本，可在链接后加 .md 直接读取正文。",
        // 7 个版本 + 中英双语的全量正文有数 MB，对模型没有意义，只保留目录
        generateLLMsFullTxt: false,
      }),
    ],
  },
  // 缩短文件访问路径
  rewrites: {
    // 首页
    [`linyaps/${latest}/README.zh_CN.md`]: "index.md",
    [`linyaps/${latest}/README.md`]: "en/index.md",
    // 最新版本
    [`linyaps/${latest}/docs/pages/en/guide/:slug*`]: "en/guide/:slug*",
    [`linyaps/${latest}/docs/pages/guide/:slug*`]: "guide/:slug*",
    // 历史版本
    "linyaps/:version/docs/pages/en/guide/:slug*": "en/guide/:version/:slug*",
    "linyaps/:version/docs/pages/guide/:slug*": "guide/:version/:slug*",
  },
  themeConfig: {
    outline: {
      level: [2, 3],
    },
    // 侧边栏
    sidebar,
    // 搜索
    search: {
      provider: "local",
      options: {
        async _render(src, env, md) {
          const path: string = env.relativePath;
          console.log(path);
          // 旧版本文档不参与搜索，避免搜索列表重复
          if (!path.startsWith("linyaps/" + versions.default)) {
            return "";
          }
          const html = await md.renderAsync(src, env);
          return html;
        },
      },
    },
    // 右侧页面介绍

    // “编辑此页”的链接
    editLink: {
      pattern: (data: { filePath: string }) => {
        let filePath = data.filePath;
        filePath = filePath.slice(filePath.indexOf("pages"));
        if (filePath.startsWith("packages/")) {
          return `https://github.com/OpenAtom-Linyaps/linyaps/edit/master/docs/${filePath}`;
        } else {
          return `https://github.com/OpenAtom-Linyaps/linyaps/edit/master/docs/${filePath}`;
        }
      },
    },
  },
};

export default defineConfig(
  // 多语言翻译
  withI18n(config, {
    title: {
      en: "Linyaps",
      zhHans: "如意玲珑",
    },
    description: {
      en: "Next-Gen Universal Package Manager for Linux",
      zhHans: "Linux跨发行版独立包管理工具集",
    },
    locales: ["zhHans", "en"],
    rootLocale: "zhHans",
    themeConfig: {
      zhHans: {
        // 顶部导航栏
        nav: [{ text: "文档版本", items: getNav("zhHans") }],
      },
      en: {
        nav: [{ text: "Doc Version", items: getNav("en") }],
      },
    },
  })
);
