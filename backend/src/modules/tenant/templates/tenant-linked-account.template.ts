export function tenantLinkedAccountTemplate(params: {
  name: string;
  contractCode?: string;
}) {
  const { name, contractCode } = params;

  return `
    <p>Xin chào <b>${name}</b>,</p>

    <p>
      Tài khoản của bạn vừa được <b>liên kết với một hợp đồng thuê mới</b>
      ${contractCode ? `(Mã hợp đồng: <b>${contractCode}</b>)` : ''}.
    </p>

    <p>
      Vui lòng đăng nhập vào hệ thống để xem chi tiết thông tin hợp đồng,
      phòng thuê và các dịch vụ liên quan.
    </p>

    <p>
      Nếu bạn <b>quên mật khẩu</b>, vui lòng sử dụng chức năng
      <i>“Quên mật khẩu”</i> tại màn hình đăng nhập để đặt lại mật khẩu.
    </p>

    <hr/>

    <p>
      Trân trọng,<br/>
      <b>Hệ thống quản lý phòng trọ</b>
    </p>
  `;
}
