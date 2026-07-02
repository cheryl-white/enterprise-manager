import { Input } from "antd";

export default function Login({ ...restProps }) {
  const { handleName, handlePassword } = restProps;

  return (
    <div className={`flex flex-col gap-2 ${restProps.className}`}>
      <Input
        placeholder="请输入姓名"
        onChange={handleName}
        value={restProps.name}
      ></Input>
      <Input
        placeholder="请输入密码"
        onChange={handlePassword}
        value={restProps.password}
      ></Input>
    </div>
  );
}
