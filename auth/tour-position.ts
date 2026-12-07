export interface TourRect{x:number;y:number;width:number;height:number}
export const intersects=(a:TourRect,b:TourRect,gap=8)=>a.x<b.x+b.width+gap&&a.x+a.width+gap>b.x&&a.y<b.y+b.height+gap&&a.y+a.height+gap>b.y;
// Bounded finite search around obstacle edges; null means minimize, never cover a control.
export function tourPosition(width:number,height:number,size:{width:number;height:number},obstacles:TourRect[],top=88,bottom=12):TourRect|null{
 if(![width,height,size.width,size.height,top,bottom].every(Number.isFinite)||size.width<=0||size.height<=0)return null;
 const left=12,right=width-size.width-12,low=height-bottom-size.height;if(right<left||low<top)return null;
 const xs=[right,left,...obstacles.flatMap(r=>[r.x-size.width-12,r.x+r.width+12])],ys=[low,top,...obstacles.flatMap(r=>[r.y-size.height-12,r.y+r.height+12])];
 for(const y of ys)for(const x of xs){const r={x,y,width:size.width,height:size.height};if(x<left||x>right||y<top||y>low)continue;if(!obstacles.some(o=>intersects(r,o)))return r;}
 return null;
}
