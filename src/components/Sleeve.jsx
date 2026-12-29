export default function Sleeve({ record }) {
  return (
    <div className="sleeve" style={{ "--wax": record.colour }}>
      <div className="disc" aria-hidden="true" />
      <img
        src={record.image}
        alt={record.title + " cover"}
        width="418"
        height="418"
      />
    </div>
  );
}
