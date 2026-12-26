# 上游维护流程

SecPulse 是 `KKKKhazix/AIHOT` 的正式 GitHub Fork。远端约定：

```text
origin    https://github.com/NoneShell/SecPulse.git
upstream  https://github.com/KKKKhazix/AIHOT.git
```

分支约定：

- `vendor-main`：上游 `main` 的只读镜像，不放 SecPulse 定制。
- `main`：SecPulse 生产分支。
- `sync/upstream-YYYYMMDD`：一次上游同步的临时审查分支。

## 同步步骤

```bash
git fetch upstream --prune
git push origin upstream/main:vendor-main
git switch main
git pull --ff-only origin main
git switch -c sync/upstream-YYYYMMDD
git merge --no-ff upstream/main
```

不要给 `site/` 或 `industry/` 配置 `merge=ours`。上游会给站点和行业接口增加必填字段，冲突必须逐项阅读并吸收新接口。

合并冲突时按以下顺序检查：

1. `docs/deploy.md` 的更新说明和数据库迁移影响。
2. `site/site.ts`、`site/models.ts` 的新增必填项。
3. `industry/taxonomy.ts` 与提示词输出契约的联动。
4. `industry/sources.json` 仅为种子，不会覆盖生产数据库中的信源。
5. `apps/`、`packages/` 的差异应当只包含可贡献给上游的通用修复。

## 合并门禁

```bash
npm ci --no-audit --no-fund
npm run typecheck
DATABASE_URL=postgres://127.0.0.1:5432/secpulse_test npm test
npm run build -w @aihot/web
npm run test:web
docker build -t secpulse:verify .
```

然后在隔离数据库上启动 `setup`、`api`、`worker`，执行：

```bash
node scripts/smoke.ts --base http://127.0.0.1:3000
node scripts/mcp-check.ts http://127.0.0.1:3000/api/mcp
```

数据库迁移不可回写或删除。生产升级前先做冷备份；只在新镜像、迁移、健康检查和模型 JSON 输出验证通过后更新 LocalServices 的源码提交指针。

## 差异策略

- 网络安全分类、信源、提示词与品牌留在 `site/`、`industry/`。
- SecPulse 专属能力放在 `modules/<name>/`。
- 通用引擎 Bug 使用独立提交，并向上游提交 PR。
- 生产历史使用 merge 保留，不对已部署的 `main` 强制 rebase。
- 开启 `git rerere` 复用重复冲突的人工决策。
