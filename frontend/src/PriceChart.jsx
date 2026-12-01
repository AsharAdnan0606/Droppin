import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

export default function PriceChart({ history }) {
  const data = history.map((h) => ({
    time: new Date(h.checked_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    price: h.price,
  }));

  const dropped = history.length > 1 && history[history.length - 1].price < history[0].price;
  const color = dropped ? "#2f6b3f" : "#1d1a16";

  return (
    <div className="h-32 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <XAxis dataKey="time" tick={{ fontSize: 11 }} stroke="#d9cfbd" />
          <YAxis domain={["auto", "auto"]} tick={{ fontSize: 11 }} stroke="#d9cfbd" width={40} />
          <Tooltip />
          <Line type="monotone" dataKey="price" stroke={color} strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}