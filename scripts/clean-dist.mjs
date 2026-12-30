import {rm} from 'node:fs/promises'
for(const name of ['.DS_Store','models/.gitkeep'])await rm('dist/'+name,{force:true})
