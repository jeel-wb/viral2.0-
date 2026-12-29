import http from 'k6/http';
import {check} from 'k6';
const origin=__ENV.STAGING;
if(!origin)throw Error('Provide an approved staging URL');
const assets=JSON.parse(open('./traffic-assets.json'));
export const options={discardResponseBodies:true,scenarios:{visits:{executor:'constant-arrival-rate',rate:Number(__ENV.RATE||2),timeUnit:'1s',duration:'1m',preAllocatedVUs:10,maxVUs:100}},thresholds:{http_req_failed:['rate<0.01'],http_req_duration:['p(95)<2000'],dropped_iterations:['count==0']}};
export default function(){
 const responses=http.batch(assets.map(path=>origin+path));
 check(responses,{complete:rs=>rs.every(r=>r.status===200)});
}
