"""Local alignment shared by the original map build and junction repair."""
import math

RC=(-138.6,87.);RR=47.
def warp(x,z):
    d=math.hypot(x-RC[0],z-RC[1])
    if d<60:
        k=RR/max(d,1) if d>49 else 1;return RC[0]+(x-RC[0])*k,RC[1]+(z-RC[1])*k
    if abs(x+151)<3.2 and -700<z<40:return x-3.8,z
    if abs(x+126)<3.2 and -700<z<40:return x-3.4,z
    if -95<x<108 and 50.5<z<55:return x,z-4.6
    if abs(x+147)<3 and 138<z<900:return x-4.6,z
    return x,z
