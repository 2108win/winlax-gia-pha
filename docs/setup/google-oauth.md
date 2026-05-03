# Setup Google OAuth

Ung dung Next.js khong can `GOOGLE_CLIENT_ID` hoac `GOOGLE_CLIENT_SECRET`
trong `.env`. Hai gia tri nay duoc cau hinh trong Supabase Dashboard, vi
Supabase la OAuth callback server cho provider Google.

## 1. Tao OAuth client trong Google Cloud

1. Vao Google Cloud Console.
2. Chon project hoac tao project moi.
3. Vao **APIs & Services > OAuth consent screen** va dien thong tin app.
4. Vao **APIs & Services > Credentials**.
5. Tao **OAuth client ID** loai **Web application**.
6. Them authorized redirect URI:

```text
https://<project-ref>.supabase.co/auth/v1/callback
```

Neu Supabase project dung custom auth domain thi dung callback URL theo domain
do.

## 2. Bat Google provider trong Supabase

1. Vao Supabase Dashboard cua project.
2. Vao **Authentication > Providers > Google**.
3. Bat Google provider.
4. Dan **Client ID** va **Client Secret** tu Google Cloud.
5. Luu cau hinh.

## 3. Cau hinh URL trong Supabase Auth

Trong **Authentication > URL Configuration**:

```text
Site URL: http://localhost:3000
Redirect URLs: http://localhost:3000/auth/callback
```

Khi deploy production, them domain production vao Site URL/Redirect URLs va cap
nhat `NEXT_PUBLIC_SITE_URL` trong bien moi truong cua server.

## 4. Bien moi truong cua app

App chi can cac bien Supabase:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
SUPABASE_SECRET_KEY=
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Khong dua Google Client Secret vao app Next.js hoac bien `NEXT_PUBLIC_*`.

## 5. Kiem tra

1. Chay app tai `http://localhost:3000`.
2. Vao `/auth/login`.
3. Bam **Tiep tuc voi Google**.
4. Lan dau dang nhap Google thanh cong, app se dua den `/auth/set-password` de
   tao mat khau cho email Google do.
5. Cac lan sau co the dang nhap bang Google hoac email/mat khau da tao.
