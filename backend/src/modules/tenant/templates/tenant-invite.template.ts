export function tenantInviteTemplate(params: {
  name: string;
  email: string;
  password: string;
  roomName?: string;
  contractCode?: string;
  startDate?: string;
}) {
  const { name, email, password, roomName, contractCode, startDate } = params;

  return `
    <p>Xin chào <b>${name}</b>,</p>

    <p>
      Bạn đã được <b>chủ trọ</b> cấp tài khoản truy cập hệ thống
      và <b>liên kết với một hợp đồng thuê</b>.
    </p>

    <p><b>Email:</b> ${email}</p>
    <p><b>Mật khẩu tạm thời:</b> ${password}</p>

    ${
      roomName || contractCode || startDate
        ? `
        <hr/>
        <p><b>Thông tin hợp đồng:</b></p>
        <ul>
          ${contractCode ? `<li>Mã hợp đồng: <b>${contractCode}</b></li>` : ''}
          ${roomName ? `<li>Phòng: <b>${roomName}</b></li>` : ''}
          ${startDate ? `<li>Ngày bắt đầu: <b>${startDate}</b></li>` : ''}
        </ul>
        `
        : ''
    }

    <p>
      Vui lòng đăng nhập và đổi mật khẩu ngay sau lần đăng nhập đầu tiên.
    </p>

    <p>
      Nếu bạn quên mật khẩu, hãy sử dụng chức năng
      <i>“Quên mật khẩu”</i> tại màn hình đăng nhập.
    </p>

    <hr/>
    <p>
      Trân trọng,<br/>
      <b>Hệ thống quản lý phòng trọ</b>
    </p>
  `;
}
