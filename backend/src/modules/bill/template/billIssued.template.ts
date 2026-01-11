export function billIssuedTemplate(params: {
  tenantName: string;
  roomName: string;
  month: number;
  year: number;
  totalAmount: number;
}) {
  const { tenantName, roomName, month, year, totalAmount } = params;

  return `
    <p>Xin chào <b>${tenantName}</b>,</p>

    <p>
      Hóa đơn tiền phòng <b>${roomName}</b> cho
      <b>tháng ${month}/${year}</b> đã được phát hành.
    </p>

    <ul>
      <li>Tổng tiền: <b>${totalAmount.toLocaleString()} VNĐ</b></li>
    </ul>

    <p>
      Vui lòng đăng nhập hệ thống để xem chi tiết và thanh toán.
    </p>

    <hr/>
    <p>
      Trân trọng,<br/>
      <b>Hệ thống quản lý phòng trọ</b>
    </p>
  `;
}
