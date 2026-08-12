import { Injectable } from '@angular/core';


import {
  Firestore,
  collection,
  addDoc,
  collectionData,
  query,
  where,
  getDocs
} from '@angular/fire/firestore';


@Injectable({
  providedIn: 'root'
})
export class Termin {

  constructor(private firestore: Firestore) {}


  async dodajTermin(termin: any) {

    console.log("SERVIS: ulazim u dodajTermin");

    const terminiRef = collection(this.firestore, 'termini');

    console.log("SERVIS: kolekcija napravljena");


    try {

      const rezultat = await addDoc(terminiRef, termin);

      console.log("SERVIS: dokument dodat, ID:", rezultat.id);

      return rezultat;

    } catch(error) {

      console.error("SERVIS: greska Firebase:", error);
      throw error;

    }

  }

  getTermini() {

  const terminiRef = collection(this.firestore, 'termini');

  return collectionData(terminiRef, {
    idField: 'id'
  });

}  

async vratiTermine(korisnikId: string) {

  const terminiRef = collection(this.firestore, 'termini');

  const q = query(
    terminiRef,
    where('korisnikId', '==', korisnikId)
  );

  const snapshot = await getDocs(q);

  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  }));

  

}

}