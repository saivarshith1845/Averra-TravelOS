import React from "react";
import PhotoPanel from "./PhotoPanel";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Average weather through the year, for choosing when to go. */
export default function DestinationClimate({ destination, picture }) {
  const { climate, name, guide_url: guideUrl, source_url: sourceUrl } = destination;
  const hasRain = climate.every((month) => month.rain !== null);

  return (
    <>
      <h2 className="dest-heading">Through the year</h2>
      <PhotoPanel className="climate-panel" photo={picture?.photo.url} caption={picture?.name}>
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
      </PhotoPanel>
      <p className="stays-credit">Averages from <a href={guideUrl || sourceUrl}>Wikivoyage</a></p>
    </>
  );
}
