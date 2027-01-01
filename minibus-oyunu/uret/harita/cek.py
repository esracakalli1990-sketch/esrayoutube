# Overture'dan kutu içini çeker: cek.py tema tip
import sys,os,time,pyarrow.dataset as ds,pyarrow.fs as fs,pyarrow.compute as pc,pyarrow.parquet as pq
t0=time.time();tema,tip=sys.argv[1:3];B=(28.920,40.995,28.995,41.045)
s=fs.S3FileSystem(anonymous=True,region='us-west-2',proxy_options=os.environ['HTTPS_PROXY'],tls_ca_file_path='/root/.ccr/ca-bundle.crt')
d=ds.dataset(f'overturemaps-us-west-2/release/2026-12-16.0/theme={tema}/type={tip}/',filesystem=s,format='parquet')
f=(pc.field('bbox','xmin')<B[2])&(pc.field('bbox','xmax')>B[0])&(pc.field('bbox','ymin')<B[3])&(pc.field('bbox','ymax')>B[1])
t=d.to_table(filter=f);pq.write_table(t,f'{tip}.parquet');print(tip,t.num_rows,round(time.time()-t0),'sn',t.column_names)
