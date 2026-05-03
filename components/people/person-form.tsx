import { Save, UserPlus } from "lucide-react";
import {
  ToastActionForm,
  ToastSubmitButton,
} from "@/components/ui/toast-action-form";
import { createPersonAction, updatePersonAction } from "@/lib/family/actions";
import { genderOptions, normalizeGender } from "@/lib/family/gender";

type PersonFormProps = {
  person?: {
    id: string;
    full_name: string;
    other_names: string | null;
    gender: string | null;
    birth_date: string | null;
    death_date: string | null;
    notes: string | null;
    hometown: string | null;
    address: string | null;
    occupation: string | null;
    short_bio: string | null;
    photo_url: string | null;
  };
};

export function PersonForm({ person }: PersonFormProps) {
  const action = person
    ? updatePersonAction.bind(null, person.id)
    : createPersonAction;

  return (
    <ToastActionForm
      action={action}
      className="bg-base-100 border-base-300 grid gap-4 rounded-2xl border p-4 shadow-sm"
      pendingMessage={person ? "Đang lưu hồ sơ..." : "Đang thêm người..."}
    >
      <fieldset className="fieldset bg-base-200/40 border-base-300 rounded-2xl border p-4">
        <legend className="fieldset-legend">Thông tin cơ bản</legend>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="form-control md:col-span-2">
            <span className="label-text">Họ tên</span>
            <input
              className="input input-bordered w-full"
              defaultValue={person?.full_name ?? ""}
              name="full_name"
              required
            />
          </label>
          <label className="form-control">
            <span className="label-text">Tên khác</span>
            <input
              className="input input-bordered w-full"
              defaultValue={person?.other_names ?? ""}
              name="other_names"
            />
          </label>
          <label className="form-control">
            <span className="label-text">Giới tính</span>
            <select
              className="select select-bordered w-full"
              defaultValue={normalizeGender(person?.gender)}
              name="gender"
            >
              {genderOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <label className="form-control">
            <span className="label-text">Quê quán</span>
            <input
              className="input input-bordered w-full"
              defaultValue={person?.hometown ?? ""}
              name="hometown"
            />
          </label>
          <label className="form-control">
            <span className="label-text">Địa chỉ</span>
            <input
              className="input input-bordered w-full"
              defaultValue={person?.address ?? ""}
              name="address"
            />
          </label>
        </div>
      </fieldset>

      <fieldset className="fieldset bg-base-200/40 border-base-300 rounded-2xl border p-4">
        <legend className="fieldset-legend">Mốc thời gian</legend>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="form-control">
            <span className="label-text">Ngày sinh</span>
            <input
              className="input input-bordered w-full"
              defaultValue={person?.birth_date ?? ""}
              name="birth_date"
              type="date"
            />
          </label>
          <label className="form-control">
            <span className="label-text">Ngày mất</span>
            <input
              className="input input-bordered w-full"
              defaultValue={person?.death_date ?? ""}
              name="death_date"
              type="date"
            />
          </label>
        </div>
      </fieldset>

      <fieldset className="fieldset bg-base-200/40 border-base-300 rounded-2xl border p-4">
        <legend className="fieldset-legend">Thông tin thêm</legend>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="form-control">
            <span className="label-text">Nghề nghiệp</span>
            <input
              className="input input-bordered w-full"
              defaultValue={person?.occupation ?? ""}
              name="occupation"
            />
          </label>
          <label className="form-control">
            <span className="label-text">Link ảnh</span>
            <input
              className="input input-bordered w-full"
              defaultValue={person?.photo_url ?? ""}
              name="photo_url"
              type="url"
            />
          </label>
          <label className="form-control md:col-span-2">
            <span className="label-text">Tiểu sử ngắn</span>
            <textarea
              className="textarea textarea-bordered min-h-24 w-full"
              defaultValue={person?.short_bio ?? ""}
              name="short_bio"
            />
          </label>
          <label className="form-control md:col-span-2">
            <span className="label-text">Ghi chú</span>
            <textarea
              className="textarea textarea-bordered min-h-24 w-full"
              defaultValue={person?.notes ?? ""}
              name="notes"
            />
          </label>
        </div>
      </fieldset>

      <div className="flex justify-end">
        <ToastSubmitButton
          className="btn btn-primary rounded-xl"
          pendingLabel={person ? "Đang lưu..." : "Đang thêm..."}
        >
          {person ? <Save size={18} /> : <UserPlus size={18} />}
          {person ? "Lưu thay đổi" : "Thêm người"}
        </ToastSubmitButton>
      </div>
    </ToastActionForm>
  );
}
