'use strict';
const assert=require('node:assert/strict'),zlib=require('node:zlib');
// Chromium screenshot of exactly one pixel: every PNG row predictor is zero.
module.exports=function pngPixel(png){assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a');const chunks=[];let header=false;for(let i=8;i<png.length;){const n=png.readUInt32BE(i),kind=png.toString('ascii',i+4,i+8);if(kind==='IHDR'){assert.equal(png.readUInt32BE(i+8),1);assert.equal(png.readUInt32BE(i+12),1);assert.equal(png[i+16],8);assert([2,6].includes(png[i+17]));header=true;}if(kind==='IDAT')chunks.push(png.subarray(i+8,i+8+n));i+=12+n;}assert(header);const row=zlib.inflateSync(Buffer.concat(chunks));assert(row[0]<=4);return Array.from(row.subarray(1,4));};
