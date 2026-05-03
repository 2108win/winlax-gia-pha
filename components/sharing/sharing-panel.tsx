import {
  ToastActionForm,
  ToastSubmitButton,
} from "@/components/ui/toast-action-form";
import {
  inviteMemberAction,
  revokeMembershipAction,
  updateMembershipRoleAction,
  updateSharingAction,
} from "@/lib/family/actions";

type Membership = {
  id: string;
  user_id: string | null;
  invited_email: string | null;
  role: string;
  status: string;
};

type SharingPanelProps = {
  visibility: string;
  shareUrl: string;
  memberships: Membership[];
};

const roleLabels: Record<string, string> = {
  viewer: "Xem",
  editor: "Sửa",
  owner: "Chủ sở hữu",
};

const statusLabels: Record<string, string> = {
  invited: "Đã mời",
  active: "Đang hoạt động",
  revoked: "Đã gỡ quyền",
};

export function SharingPanel({
  visibility,
  shareUrl,
  memberships,
}: SharingPanelProps) {
  return (
    <div className="max-w-4xl space-y-6">
      <section className="border-base-300 bg-base-100 rounded-2xl border p-5 shadow-sm">
        <p className="text-base-content/55 text-xs font-semibold tracking-wide uppercase">
          Quyền truy cập
        </p>
        <h1 className="mt-1 text-2xl font-semibold">Chia sẻ</h1>
        <ToastActionForm
          action={updateSharingAction}
          className="mt-6 space-y-4"
          pendingMessage="Đang lưu chia sẻ..."
        >
          <label className="form-control">
            <span className="label-text">Chế độ hiển thị</span>
            <select
              className="select select-bordered"
              defaultValue={visibility}
              name="visibility"
            >
              <option value="private">Riêng tư</option>
              <option value="link">Ai có link</option>
              <option value="public">Công khai</option>
            </select>
          </label>
          <ToastSubmitButton
            className="btn btn-primary rounded-xl"
            pendingLabel="Đang lưu..."
          >
            Lưu chia sẻ
          </ToastSubmitButton>
        </ToastActionForm>
        <div className="mt-6">
          <label className="label-text">Link chia sẻ</label>
          <input
            className="input input-bordered mt-1 w-full"
            readOnly
            value={shareUrl}
          />
        </div>
      </section>

      <section className="border-base-300 bg-base-100 rounded-2xl border p-5 shadow-sm">
        <h2 className="text-lg font-semibold">Mời thành viên</h2>
        <ToastActionForm
          action={inviteMemberAction}
          className="mt-4 grid gap-3 md:grid-cols-[1fr_160px_auto]"
          pendingMessage="Đang gửi lời mời..."
        >
          <input
            aria-label="Email mời"
            className="input input-bordered"
            name="invited_email"
            required
            type="email"
          />
          <select
            className="select select-bordered"
            defaultValue="viewer"
            name="role"
          >
            {Object.entries(roleLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          <ToastSubmitButton
            className="btn btn-primary rounded-xl"
            pendingLabel="Đang mời..."
          >
            Mời
          </ToastSubmitButton>
        </ToastActionForm>
        <ul className="divide-base-200 mt-4 divide-y">
          {memberships.map((membership) => (
            <li
              className="grid gap-3 py-3 md:grid-cols-[1fr_160px_auto]"
              key={membership.id}
            >
              <div>
                <p className="font-medium">
                  {membership.invited_email ?? membership.user_id}
                </p>
                <p className="text-base-content/60 text-sm">
                  {statusLabels[membership.status] ?? membership.status}
                </p>
              </div>
              <ToastActionForm
                action={updateMembershipRoleAction.bind(null, membership.id)}
                pendingMessage="Đang lưu quyền..."
              >
                <select
                  className="select select-bordered w-full"
                  defaultValue={membership.role}
                  name="role"
                >
                  {Object.entries(roleLabels).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
                <ToastSubmitButton
                  className="btn btn-sm mt-2 w-full"
                  pendingLabel="Đang lưu..."
                >
                  Lưu quyền
                </ToastSubmitButton>
              </ToastActionForm>
              <ToastActionForm
                action={revokeMembershipAction.bind(null, membership.id)}
                confirmMessage="Gỡ quyền thành viên này?"
                pendingMessage="Đang gỡ quyền..."
              >
                <ToastSubmitButton
                  className="btn btn-error btn-outline rounded-xl"
                  pendingLabel="Đang gỡ..."
                >
                  Gỡ quyền
                </ToastSubmitButton>
              </ToastActionForm>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
