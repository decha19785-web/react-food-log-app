//AddFood.jsx

import React from 'react'

import logo from './../assets/logo.png'

import FooterSAU from './../components/FooterSAU'

import { Link } from 'react-router-dom'

import { useState } from 'react'

import supabase from './../services/supabaseClient'

 

export default function AddFood() {

  // สร้างตัวแปร State สำหรับข้อมูลบน component ที่ต้องบริหารจัดการ

  const [foodName, setFoodName] = useState('')

  const [foodWhere, setFoodWhere] = useState('')

  const [foodPerson, setFoodPerson] = useState('')

  const [foodPay, setFoodPay] = useState('')

  const [foodImageUrl, setFoodImageUrl] = useState('') //เก็บที่อยู่ของรูป

  const [foodImageFile, setFoodImageFile] = useState(null) //เก็บไฟล์รูปที่เลือก

 

 

  // สร้างฟังก์ชันสำหรับจัดการการเลือกไฟล์รูปภาพ

  const handleImageChange = (e) => {

    const file = e.target.files[0] //ดึงไฟล์ที่เลือกมาเก็บในตัวแปร file

 

    if (file) {

      setFoodImageFile(file) //เก็บไฟล์รูปที่เลือกไว้ใน State

      const imageUrl = URL.createObjectURL(file) //สร้าง URL ชั่วคราวสำหรับแสดงรูปที่เลือก

      setFoodImageUrl(imageUrl) //เก็บ URL ของรูปที่เลือกไว้ใน State

    }

  }

 

  // สร้างฟังก์ชันบันทึก

  const handleSaveClick = async () => {

    // Validate UI - ตรวจสอบว่าข้อมูลที่ป้อนครบหรือไม่ (ตรวจสอบจากตัวแปร state)

    if(!foodName || !foodWhere || !foodPerson || !foodPay || !foodImageFile) {

      alert('กรุณาป้อนข้อมูลให้ครบทุกช่อง และเลือกรูปภาพด้วยครับ') //สามารถใช้ Swal

      return //หยุดการทำงานของฟังก์ชันนี้ทันที

    }

 

    // upload ไฟล์รูปไปยัง Storage บน Supabase

    // ตั้งชืิ่อรูปที่ไม่ซ้ำกัน

    const newFileName = `${Date.now()}_${foodImageFile.name}` //ตั้งชื่อไฟล์ใหม่โดยใช้ timestamp ต่อท้ายชื่อไฟล์เดิม เพื่อให้ชื่อไฟล์ไม่ซ้ำกัน

    const { error: uploadError } = await supabase.storage

                                            .from('food_bk')

                                            .upload(newFileName, foodImageFile)  //(ชื่อรูป, ตัวรูป)

 

    // ดึงที่อยู่ของไฟล์รูปที่อัปโหลดมาเก็บในตัวแปร เพื่อบันทึกไปยังฐานข้อมูล

    // ตัวแปรเก็บที่อยู่รูป

    let food_image_url = ''

    const {data} = supabase.storage.from('food_bk')

                    .getPublicUrl(newFileName) //ดึงที่อยู่ของไฟล์รูปที่อัปโหลดมาเก็บในตัวแปร data

    food_image_url = data.publicUrl //เก็บที่อยู่ของรูปที่อัปโหลดไว้ในตัวแปร food_image_url

 

    // บันทึกข้อมูลไปยัง Supabase

    const { error: insertError } = await supabase.from('food_tb')

                                            .insert({

                                              food_name: foodName,

                                              food_where: foodWhere,

                                              food_person: foodPerson,

                                              food_pay: parseFloat(foodPay), //แปลงค่าเป็นตัวเลขทศนิยม

                                              food_image_url: food_image_url

                                            })

 

    // แสดงข้อความแจ้งเตือนว่าบันทึกสำเร็จแล้ว

    alert('บันทึกข้อมูลการกินเรียบร้อยแล้วครับ') //สามารถใช้ Swal

 

    // ย้อนกลับไปยังหน้าแสดงข้อมูลการกินทั้งหมด

    window.location.href = '/showallfood'

  }

 

  // สร้างฟังก์ชันยกเลิก

  const handleCancelClick = () => {

    // ล้างข้อมูลที่ป้อนในฟอร์มทั้งหมด ซึ่งก็คือการรีเซ็ต State ให้กลับเป็นค่าเริ่มต้น

    setFoodName('')

    setFoodWhere('')

    setFoodPerson('')

    setFoodPay('')

    setFoodImageUrl('')

    setFoodImageFile(null)

  }

 

  //ส่วนของหน้าจอ

  return (

    <>

      {/* ส่วนของรายละเอียดของหน้าเพิ่มข้อมูลการกินทั้งหมด */}

      <div className='w-3/5 mx-auto flex flex-col items-center shadow-lg

                      border border-gray-300 rounded p-10 mt-30'>

 

        {/* แสดงรูป logo */}

        <img src={logo} alt="logo" className='w-30' />

 

        {/* แสดงชื่อเว็บ */}

        <h1 className='text-2xl mt-5 font-bold text-blue-500'>

          Food Log App (การกินของฉัน)

        </h1>

        <h1 className='text-2xl mt-2 font-bold text-blue-500'>

          🍔🍟🌭เพิ่มข้อมูลการกิน 🥙🌮🍱

        </h1>

 

        {/* ส่วนของการป้อนข้อมูล เลือกรูป และปุ่มบันทึกปุ่มยกเลิก */}

        {/* ป้อนกินอะไร */}

        <div className='mt-10 w-full'>

          <label>กินอะไร</label>

          <input value={foodName} onChange={(e) => setFoodName(e.target.value)}

            type="text" placeholder='เช่น ข้าวผัดกะเพรา KFC Pizza'

            className='w-full border border-gray-300 rounded p-2' />

        </div>

        {/* ป้อนกินที่ไหน */}

        <div className='mt-4 w-full'>

          <label>กินที่ไหน</label>

          <input value={foodWhere} onChange={(e) => setFoodWhere(e.target.value)}

            type="text" placeholder='เช่น ที่ร้าน ริมทะเล ห้องอาหาร'

            className='w-full border border-gray-300 rounded p-2' />

        </div>

        {/* ป้อนกินกับใคร */}

        <div className='mt-4 w-full'>

          <label>กินกับใคร</label>

          <input value={foodPerson} onChange={(e) => setFoodPerson(e.target.value)}

            type="text" placeholder='เช่น ครอบครัว เพื่อน คู่รัก'

            className='w-full border border-gray-300 rounded p-2' />

        </div>

        {/* ป้อนกินไปเท่าไหร่ */}

        <div className='mt-4 w-full'>

          <label>กินไปเท่าไหร่</label>

          <input value={foodPay} onChange={(e) => setFoodPay(e.target.value)}

            type="number" placeholder='เช่น 2000 500.75 15000'

            className='w-full border border-gray-300 rounded p-2' />

        </div>

        {/* เลือกรูป */}

        <div className='mt-4 w-full flex flex-col items-start'>

          <label>เลือกรูป </label>

          <input onChange={handleImageChange}

            type="file" accept='image/*' id="select-image"

            className='w-full border border-gray-300 rounded p-2 hidden' />

          <label htmlFor="select-image" className='cursor-pointer px-6 py-2 bg-green-700 rounded text-white'>

            Browse...

          </label>

          {/* แสดงรูปที่เลือก (image preview) */}

          {

            // ตรวจสอบว่า foodImageUrl มีค่าหรือไม่ (มีรูปที่เลือก) จึงแสดงรูปนั้น

            foodImageUrl &&

            <img src={foodImageUrl} alt="Selected"

              className='mt-4 h-30 rounded' />

          }

        </div>

        {/* ปุ่มบันทึก */}

        <button onClick={handleSaveClick}

          className='w-full mt-6 py-2 bg-blue-500 rounded text-white

                         hover:bg-blue-600 cursor-pointer'>

          บันทึก

        </button>

        {/* ปุ่มยกเลิก */}

        <button  onClick={handleCancelClick}

          className='w-full mt-2 py-2 bg-red-500 rounded text-white

                         hover:bg-red-600 cursor-pointer'>

          ยกเลิก

        </button>

 

        {/* ข้อความลิงค์กลับไปยังหน้า /showallfood */}

        <Link to="/showallfood" className='mt-4 text-blue-500 hover:underline'>

          กลับไปยังหน้าแสดงข้อมูลการกินทั้งหมด

        </Link>

      </div>

 

      {/* ส่วนของ Footer */}

      <FooterSAU />

    </>

  )

}