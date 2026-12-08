const STATUS_COLORS = {
  booked: { bg: '#dbeafe', text: '#1d4ed8', dot: '#2563eb' },
  'in-transit': { bg: '#ffedd5', text: '#c2410c', dot: '#ea580c' },
  'out-for-delivery': { bg: '#f3e8ff', text: '#7e22ce', dot: '#9333ea' },
  delivered: { bg: '#dcfce7', text: '#15803d', dot: '#16a34a' },
  cancelled: { bg: '#f3f4f6', text: '#4b5563', dot: '#6b7280' },
};

function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  const badgeStyle = STATUS_COLORS[status] || STATUS_COLORS.booked;

  return (
    <div className="parcel-card">
      <div className="parcel-card-header">
        <div>
          <span className="tracking-label">Tracking ID</span>
          <h3 className="tracking-id">{trackingId}</h3>
        </div>
        <div className="badge-group">
          {serviceType === 'express' && (
            <span className="express-tag">EXPRESS</span>
          )}
          <span
            className="status-pill"
            style={{
              backgroundColor: badgeStyle.bg,
              color: badgeStyle.text,
            }}
          >
            <span
              className="status-dot"
              style={{ backgroundColor: badgeStyle.dot }}
            />
            {status}
          </span>
        </div>
      </div>

      <div className="parcel-card-body">
        <div className="parcel-detail">
          <span className="detail-label">Destination</span>
          <span className="detail-value">{destinationCity}</span>
        </div>
        <div className="parcel-detail">
          <span className="detail-label">Weight</span>
          <span className="detail-value">{weightKg} kg</span>
        </div>
        <div className="parcel-detail">
          <span className="detail-label">Service</span>
          <span className="detail-value capitalize">{serviceType}</span>
        </div>
        <div className="parcel-detail">
          <span className="detail-label">Charge</span>
          <span className="detail-value price">₹{charge}</span>
        </div>
      </div>

      {status === 'booked' && (
        <div className="parcel-card-footer">
          <button
            type="button"
            className="btn-cancel"
            onClick={() => onCancel(trackingId)}
          >
            Cancel Parcel
          </button>
        </div>
      )}
    </div>
  );
}

export default ParcelCard;
