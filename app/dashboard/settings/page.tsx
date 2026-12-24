import { requireOnboardedUser } from "@/lib/auth";
import { listRecords } from "@/lib/db";
import { Toggle } from "@/components/interactive";
import { UserAvatar } from "@/components/avatar-menu";
import { currentWorkspace } from "@/lib/workspaces";
import { canManageWorkspace } from "@/lib/permissions";
import {
  ChangeEmailButton,
  ChangePasswordControls,
  DisplayNameForm,
  McpUrlField,
  SignOutAllButton,
  WeeklyGoalForm,
} from "./settings-widgets";

export const metadata = { title: "Settings" };

function Section({ id, title, desc, children }: { id?: string; title: string; desc?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24">
      <h2 className="text-lg font-bold">{title}</h2>
      {desc && <p className="mt-0.5 text-sm text-muted">{desc}</p>}
      <div className="card mt-3 divide-y divide-line px-5">{children}</div>
    </section>
  );
}

function Row({ title, desc, children }: { title: string; desc?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-4">
      <div className="min-w-0">
        <p className="font-semibold">{title}</p>
        {desc && <p className="mt-0.5 text-sm text-muted">{desc}</p>}
      </div>
      {children}
    </div>
  );
}

function ToggleRow({
  title,
  desc,
  field,
  on,
  endpoint = "/api/app/settings",
  disabled = false,
}: {
  title: string;
  desc: string;
  field: string;
  on: boolean;
  endpoint?: string;
  disabled?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-6 py-4">
      <div>
        <p className="font-semibold">{title}</p>
        <p className="mt-0.5 max-w-xl text-sm text-muted">{desc}</p>
      </div>
      <Toggle on={on} endpoint={endpoint} field={field} label={title} disabled={disabled} />
    </div>
  );
}

export default async function SettingsPage() {
  const user = await requireOnboardedUser();
  const [apps, workspace] = await Promise.all([
    listRecords<{ app_name: string; created_at: string }>("connected_apps", { user_id: user.id }),
    currentWorkspace(user),
  ]);
  const canManageStorage = await canManageWorkspace(workspace.id, user.id);

  return (
    <div className="flex max-w-3xl flex-col gap-10">
      <div className="flex flex-wrap items-center gap-5">
        <UserAvatar name={user.display_name || user.email} size={72} />
        <div className="min-w-0 flex-1 basis-64">
          <p className="mb-2 truncate text-sm text-muted">Signed in as {user.email}</p>
          <DisplayNameForm initial={user.display_name} />
        </div>
      </div>

      <Section title="Sign-in">
        <Row title="Email" desc={user.email}>
          <ChangeEmailButton current={user.email} />
        </Row>
        <Row title="Password">
          <ChangePasswordControls />
        </Row>
        <Row title="Signed-in devices" desc="Signs you out everywhere, including here.">
          <SignOutAllButton />
        </Row>
      </Section>

      <Section title="Posting">
        <Row title="Weekly goal" desc="How many posts you want out each week.">
          <WeeklyGoalForm initial={user.weekly_posting_goal} />
        </Row>
        <ToggleRow
          title="Use file name as caption"
          desc="Start the caption from the uploaded file's name."
          field="pref_filename_caption"
          on={!!user.pref_filename_caption}
        />
        <ToggleRow
          title="24-hour time"
          desc="Show times as 14:30 instead of 2:30 PM."
          field="pref_24h_time"
          on={!!user.pref_24h_time}
        />
        <ToggleRow
          title="Convert videos for each platform"
          desc="Recommended. Turn it off to post your file exactly as uploaded, though some platforms may reject it."
          field="pref_server_video_processing"
          on={!!user.pref_server_video_processing}
        />
      </Section>

      <Section title="Emails" desc="What we send to your inbox.">
        <ToggleRow
          title="Reminders"
          desc="When you haven't posted in a while or an account disconnects."
          field="email_automation"
          on={!!user.email_automation}
        />
        <ToggleRow
          title="Failed posts"
          desc="One email per platform when a post doesn't go out."
          field="email_failure_alerts"
          on={!!user.email_failure_alerts}
        />
        <ToggleRow
          title="Post recaps"
          desc="Links to everywhere a post went live."
          field="email_post_summary"
          on={!!user.email_post_summary}
        />
      </Section>

      <Section id="storage" title="Storage">
        <ToggleRow
          title="Free up space automatically"
          desc={`When storage is full, delete the oldest files no post or draft uses. Off means new uploads stop instead.${
            canManageStorage ? "" : " Only workspace owners and admins can change this."
          }`}
          field="auto_cleanup_storage"
          endpoint="/api/app/workspace"
          on={(workspace.auto_cleanup_storage ?? 1) === 1}
          disabled={!canManageStorage}
        />
      </Section>

      <Section title="Claude and other apps" desc="Manage your posts from Claude or any app that speaks MCP.">
        <div className="py-4">
          <p className="mb-2 font-semibold">Server address</p>
          <McpUrlField />
          <p className="mt-2 text-sm text-muted">
            Add it in your app and sign in with an API key.{" "}
            <a href="/mcp" className="font-semibold text-primary-deep hover:underline">Setup guide</a>
          </p>
        </div>
        {apps.map((a, i) => (
          <Row key={i} title={a.app_name}>
            <span className="text-sm text-muted">since {new Date(a.created_at).toLocaleDateString()}</span>
          </Row>
        ))}
      </Section>
    </div>
  );
}
