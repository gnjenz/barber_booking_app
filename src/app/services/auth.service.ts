import { Injectable } from '@angular/core';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  getIdToken,
  signOut,
  updateProfile
} from 'firebase/auth';

import { getAnalytics } from 'firebase/analytics';

import {
  getFirestore,
  doc,
  setDoc,
  getDoc
} from 'firebase/firestore';


const firebaseConfig = {
  apiKey: "AIzaSyC6W9DbgdxbX_O9eYrhbBpgYGUg2uWLJSs",
  
  authDomain: "aplikacija-za-zakazivanje.firebaseapp.com",
  databaseURL: "https://aplikacija-za-zakazivanje-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "aplikacija-za-zakazivanje",
  storageBucket: "aplikacija-za-zakazivanje.firebasestorage.app",
  messagingSenderId: "550708117469",
  appId: "1:550708117469:web:263b06e66dbc62cd098034",
  measurementId: "G-MGRV6D0JGT"
};


@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private app = initializeApp(firebaseConfig);

  private auth = getAuth(this.app);

  private analytics = getAnalytics(this.app);

  private db = getFirestore(this.app);


  constructor() {}


  async register(
  name: string,
  lastname: string,
  number: string,
  email: string,
  pass: string
) {
  try {

    const userCredential =
      await createUserWithEmailAndPassword(
        this.auth,
        email,
        pass
      );

    const user = userCredential.user;

    const db = getFirestore(this.app);

    await setDoc(doc(db, 'korisnici', user.uid), {
      ime: name,
      prezime: lastname,
      telefon: number,
      email: email
    });

    console.log('Korisnik uspešno kreiran:', user.uid);

    return user;

  } catch (error) {
    console.error('Greška pri registraciji:', error);
    throw error;
  }
}


  async login(
    email: string,
    pass: string
  ) {

    try {

      const userCredential =
        await signInWithEmailAndPassword(
          this.auth,
          email,
          pass
        );

      const token =
        await getIdToken(
          userCredential.user,
          true
        );

      localStorage.setItem(
        'token',
        token
      );

      return userCredential.user;

    } catch (error) {

      throw error;
    }
  }


  getCurrentUser() {

    return this.auth.currentUser;

  }

  async getUserData(): Promise<{
  ime: string;
  prezime: string;
  brojTelefona: string;
  email: string;
} | null> {

  const user = this.auth.currentUser;

  if (!user) {
    return null;
  }

  const db = getFirestore(this.app);

  const userRef = doc(db, 'korisnici', user.uid);
  const userSnap = await getDoc(userRef);

  if (userSnap.exists()) {

    const podaci = userSnap.data();

    return {
      ime: podaci['ime'] || '',
      prezime: podaci['prezime'] || '',
      brojTelefona: podaci['brojTelefona'] || '',
      email: user.email || ''
    };
  }

  return {
    ime: '',
    prezime: '',
    brojTelefona: '',
    email: user.email || ''
  };
}


  async logout() {

    await signOut(this.auth);

  }

}