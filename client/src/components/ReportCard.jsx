export default function ReportCard({ title, report }) {

    if (!report) {
        return null;
    }

    return (
        <div className="report-card">

            <h3>{title}</h3>

            <p>{report.start} to {report.end}</p>

            {report.count === 0 ? (
                <p>No readings found for this period.</p>
            ) : (
                <>
                    <p>Average glucose</p>

                    <h1>
                        {Number(report.average).toFixed(1)}
                        <small> mg/dl</small>
                    </h1>

                    <div className="report-stats">
                        <div>
                            <p>Highest</p>
                            <strong>{report.highest}</strong>
                        </div>

                        <div>
                            <p>Lowest</p>
                            <strong>{report.lowest}</strong>
                        </div>

                        <div>
                            <p>Readings</p>
                            <strong>{report.count}</strong>
                        </div>
                    </div>
                </>
            )}

        </div>
    );
}