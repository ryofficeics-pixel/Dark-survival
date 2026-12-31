/** median 30 frame di atas 40 ms = perangkat terlalu lambat untuk efek */
export const slowDevice=(dts:number[])=>dts.length>=30&&[...dts].sort((a,b)=>a-b)[dts.length>>1]>.04
