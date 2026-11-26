import { AdminShell } from "@/components/admin/shell";
import { Editor } from "@/components/admin/editor";
import { requireAdmin } from "@/lib/permissions";
import { settings } from "@/lib/data";
import { settingFields } from "@/lib/admin-config";
import { saveSettings } from "../actions";
export default async function Settings() {
  const user = await requireAdmin(true),
    s = await settings();
  return (
    <AdminShell role={user.role} name={user.name}>
      <div className="stack">
        <h1>Website Settings</h1>
        <Editor
          fields={settingFields.map((f) => ({
            ...f,
            value: s[f.key as keyof typeof s],
          }))}
          action={saveSettings}
        />
      </div>
    </AdminShell>
  );
}
