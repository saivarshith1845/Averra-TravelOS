import React from "react";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Average weather through the year, for choosing when to go. */
export default function DestinationClimate({ destination }) {
  const { climate, name, source_url: sourceUrl } = destination;
  const hasRain = climate.every((month) => month.rain !== null);

  return (
    <>
      <h2 className="dest-heading">Through the year</h2>
      <div className="climate-scroll" role="region" aria-label={`Average weather in ${name}`} tabIndex={0}>
        <table className="climate-table">
          <thead>
            <tr>
              <td />
              {MONTHS.map((month) => <th key={month} scope="col">{month}</th>)}
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">High, °C</th>
              {climate.map((month, index) => <td key={MONTHS[index]}><strong>{month.high}</strong></td>)}
            </tr>
            <tr>
              <th scope="row">Low, °C</th>
              {climate.map((month, index) => <td key={MONTHS[index]}>{month.low}</td>)}
            </tr>
            {hasRain && (
              <tr>
                <th scope="row">Rain or snow, mm</th>
                {climate.map((month, index) => <td key={MONTHS[index]}>{month.rain}</td>)}
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <p className="stays-credit">Averages from <a href={sourceUrl}>Wikivoyage</a></p>
    </>
  );
}
