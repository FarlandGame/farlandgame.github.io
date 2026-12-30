// Generate the terrain off the input thread. The two maps are transferred once.
import {geometry,heights} from './field-mesh.mjs?v=49.1';
self.onmessage=({data:{small,flat}})=>{
  try{
    const mesh=geometry(small||flat,flat);
    mesh.shadow=mesh.shadow.transferToImageBitmap();
    mesh.signs=mesh.signs.transferToImageBitmap();
    const buffers=[mesh.vertices.buffer,mesh.indices.buffer,mesh.shadow,mesh.signs];
    if(!flat){mesh.heights=heights();buffers.push(mesh.heights.buffer);}
    self.postMessage(mesh,buffers);
  }catch{self.postMessage(null);}
};
