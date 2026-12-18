import sys,subprocess,numpy as np
for f in sys.argv[1:]:
    p=subprocess.run(['ffmpeg','-loglevel','error','-i',f,'-vf','scale=108:192,format=gray','-f','rawvideo','-'],capture_output=True)
    a=np.frombuffer(p.stdout,np.uint8).reshape(-1,192,108).astype(float)
    d=np.abs(np.diff(a,axis=0)).mean((1,2))
    bad=[i+1 for i in range(1,len(d)-1) if d[i]>4*max(0.5,(d[i-1]+d[i+1])/2) and d[i]>6]
    print(f,len(a),'flag',bad[:8])
