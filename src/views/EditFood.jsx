import React from 'react'

import logo from './../assets/logo.png'

import FooterSAU from './../components/FooterSAU'

import { Link, useParams } from 'react-router-dom'

import { useState, useEffect } from 'react'

import supabase from './../services/supabaseClient'

 

export default function EditFood() {

  const { id } = useParams()

 

  // สร้างตัวแปร State สำหรับข้อมูลบน component ที่ต้องบริหารจัดการ

  const [foodName, setFoodName] = useState('')

  const [foodWhere, setFoodWhere] = useState('')

  const [foodPerson, setFoodPerson] = useState('')

  const [foodPay, setFoodPay] = useState('')

  const [foodImageUrl, setFoodImageUrl] = useState('') //เก็บที่อยู่ของรูป

  const [foodImageFile, setFoodImageFile] = useState(null) //เก็บไฟล์รูปที่เลือก

 

  // ดึงข้อมูลรายการอาหารมาแสดงที่หน้าจอเพื่อแก้ไข

  useEffect(()=>{

    //ดึงข้อมูลจาก supabase

    const fetchData = async () => {

      const { data, error } = await supabase.from('food_tb')

                                          .select('*')

                                          .eq('id', id) //เงื่อนไขในการดึงข้อมูล

                                          .single()

 

      if (error) {

        alert('พบปัญหาในการดึงข้อมูล กรุณาลองใหม่อีกครั้ง')

        return

      }

 

      //กำหนดค่าข้อมูลให้กับตัวแปร state

      setFoodName(data.food_name)

      setFoodWhere(data.food_where)

      setFoodPerson(data.food_person)

      setFoodPay(data.food_pay)

      setFoodImageUrl(data.food_image_url)

    }

 

    fetchData()

  },[])

 

 

  // สร้างฟังก์ชันสำหรับจัดการการเลือกไฟล์รูปภาพ

  const handleImageChange = (e) => {

    const file = e.target.files[0] //ดึงไฟล์ที่เลือกมาเก็บในตัวแปร file

 

    if (file) {

      setFoodImageFile(file) //เก็บไฟล์รูปที่เลือกไว้ใน State

      const imageUrl = URL.createObjectURL(file) //สร้าง URL ชั่วคราวสำหรับแสดงรูปที่เลือก

      setFoodImageUrl(imageUrl) //เก็บ URL ของรูปที่เลือกไว้ใน State

    }

  }

 

  // สร้างฟังก์ชันบันทึกแก้ไข

  const handleSaveClick = async () => {

    // Validate UI - ตรวจสอบว่าข้อมูลที่ป้อนครบหรือไม่ (ตรวจสอบจากตัวแปร state)

    if(!foodName || !foodWhere || !foodPerson || !foodPay) {

      alert('กรุณาป้อนข้อมูลให้ครบทุกช่อง และเลือกรูปภาพด้วยครับ') //สามารถใช้ Swal

      return //หยุดการทำงานของฟังก์ชันนี้ทันที

    }

 

    // ตรวจสอบว่ามีการแก้ไขรูปหรือไม่

    if(foodImageFile){

      //มีการแก้ไขรูป (ต้องลบรูปเก่า และอัปโหลดรูปใหม่ พร้อมกับบันทึกแก้ไขข้อมูลในตาราง)

      //ลบรูปเก่า ลบไฟล์ออกจาก food_bk

      //จากที่อยู่ของไฟล์รูป ตัดให้เหลือชื่อไฟล์รูปเท่านั้น

      //https://byagoxnxyfffutpvybqa.supabase.co/storage/v1/object/public/food_bk/aa.jpg

      const fileName = foodImageUrl.split('/').pop()

      const { error: deleteFileError } = await supabase.storage.from('food_bk')

                                                  .remove([fileName])

 

      if (deleteFileError) {

        alert('พบปัญหาในการลบไฟล์ข้อมูล กรุณาลองใหม่อีกครั้ง')

        return

      }

 

      // upload ไฟล์รูปไปยัง Storage บน Supabase

      // ตั้งชืิ่อรูปที่ไม่ซ้ำกัน

      const newFileName = `${Date.now()}_${foodImageFile.name}` //ตั้งชื่อไฟล์ใหม่โดยใช้ timestamp ต่อท้ายชื่อไฟล์เดิม เพื่อให้ชื่อไฟล์ไม่ซ้ำกัน

      const { error: uploadError } = await supabase.storage

                                              .from('food_bk')

                                              .upload(newFileName, foodImageFile)  //(ชื่อรูป, ตัวรูป)

 

      // ดึงที่อยู่ของไฟล์รูปที่อัปโหลดมาเก็บในตัวแปร เพื่อบันทึกไปยังฐานข้อมูล

      // ตัวแปรเก็บที่อยู่รูป

      let food_image_url = ''

      const {data} = supabase.storage.from('food_bk')

                      .getPublicUrl(newFileName) //ดึงที่อยู่ของไฟล์รูปที่อัปโหลดมาเก็บในตัวแปร data

      food_image_url = data.publicUrl //เก็บที่อยู่ของรูปที่อัปโหลดไว้ในตัวแปร food_image_url

 

      // บันทึกแก้ไขข้อมูลไปยัง Supabase

      const { error: updateError } = await supabase.from('food_tb')

                                              .update({

                                                food_name: foodName,

                                                food_where: foodWhere,

                                                food_person: foodPerson,

                                                food_pay: parseFloat(foodPay), //แปลงค่าเป็นตัวเลขทศนิยม

                                                food_image_url: food_image_url

                                              })

                                              .eq('id', id) //เงื่อนไขในการแก้ไขข้อมูล

 

      if (updateError) {

        alert('พบปัญหาในการบันทึกแก้ไขข้อมูล กรุณาลองใหม่อีกครั้ง')

        return

      }

    }else{

      //ไม่มีการแก้ไขรูป (ไม่ต้องลบรูปเก่า และอัปโหลดรูปใหม่ ให้บันทึกแก้ไขข้อมูลในตารางเลย)

      // บันทึกแก้ไขข้อมูลไปยัง Supabase

      const { error: updateError } = await supabase.from('food_tb')

                                              .update({

                                                food_name: foodName,

                                                food_where: foodWhere,

                                                food_person: foodPerson,

                                                food_pay: parseFloat(foodPay), //แปลงค่าเป็นตัวเลขทศนิยม

                                                food_image_url: foodImageUrl

                                              })

                                              .eq('id', id) //เงื่อนไขในการแก้ไขข้อมูล

 

     

      if (updateError) {

        alert('พบปัญหาในการบันทึกแก้ไขข้อมูล กรุณาลองใหม่อีกครั้ง')

        return

      }

    }

 

    // แสดงข้อความแจ้งเตือนว่าบันทึกสำเร็จแล้ว

    alert('บันทึกข้อมูลการกินเรียบร้อยแล้วครับ') //สามารถใช้ Swal

 

    // ย้อนกลับไปยังหน้าแสดงข้อมูลการกินทั้งหมด

    window.location.href = '/showallfood'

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

          🍔🍟🌭แก้ไขข้อมูลการกิน 🥙🌮🍱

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

          บันทึกแก้ไข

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

 