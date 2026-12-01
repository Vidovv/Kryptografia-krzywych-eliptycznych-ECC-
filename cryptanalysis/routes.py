"""Endpointy pokazowe — przyjmują tylko krótkie liczby, nigdy klucze PEM."""
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from . import pollard_rho, pohlig_hellman, timing_attack
from .core import CURVES

router=APIRouter(prefix='/cryptanalysis', tags=['Kryptoanaliza — laboratorium'])

class Request(BaseModel):
    secret:int=Field(default=7,ge=1,le=41)
    repetitions:int=Field(default=80,ge=20,le=200)

@router.get('/curves')
def curves():
    return CURVES

@router.post('/pollard-rho')
def rho(payload:Request):
    try:return pollard_rho.solve(payload.secret)
    except ValueError as e:raise HTTPException(400,str(e)) from e

@router.post('/pohlig-hellman')
def pohlig(payload:Request):
    try:return pohlig_hellman.solve(payload.secret)
    except ValueError as e:raise HTTPException(400,str(e)) from e

@router.post('/timing')
def timing(payload:Request):
    try:return timing_attack.run(payload.secret,payload.repetitions)
    except ValueError as e:raise HTTPException(400,str(e)) from e
