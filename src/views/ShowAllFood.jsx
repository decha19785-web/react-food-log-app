import React from 'react'
import FooterSAU from './../components/FooterSAU'
import logo from './../assets/logo.png'
import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import supabase from './../services/supabaseClient'
import Swal from 'sweetalert2'
 
export default function ShowAllFood() {
  // สร้างตัวแปรประเภท state เพื่อเก็บข้อมูลการกินทั้งหมดที่ดึงมาจาก Supabase
  const [foods, setFoods] = useState([])

  useEffect(() => {
      // ฟังก์ชันนีดึงข้อมูลการกินทั้งหมดจาก Supabase 
      const fetchFood = async () => {
        //โค้ดดึงข้อมูลจาก Supabase 
        const { data, error } = await  supabase.from('food_tb').select('*')
       
        //ตรวจสอบว่ามี error หรือไม่
        if (error) {
          Swal.fire({
            icon: 'error',
            title: 'เกิดข้อผิดพลาด',
            text: 'ไม่สามารถดึงข้อมูลการกินได้ กรุณาลองใหม่อีกครั้ง',
          })

          return
        }
        //กรณีที่ไม่มี error เราจะเอาข้อมูลไปเก็บในตัวแปลประเภท state เพื่อเอาไปใช้ในการแสดงผลในตาราง
        setFoods(data)

      }


      //เรียกใช้ฟังก์ชันดึงข้อมูลให้ทำงาน
      fetchFood()

  }, [])
  // ฟังก์ชันสำหรับจัดการการลบข้อมูลการกิน
  const handlDeleteFoodClick = async (Id,food_image_url) => {
  //ถามผู้ใช้ก่อนว่าต้องการลบข้อมูลนี้หรือไม่
    if(confirm('คุณต้องการลบข้อมูลนี้หรือไม่?')) {
        //ลบข้อมูลออกจาก food_tb
        const {  error: deleteError  } = await supabase .from('food_tb')
                                                       .delete()
                                                       .eq('id', Id) //เงื่อนในการลบข้อมูล
        if(deleteError) {
          alert('เกิดข้อผิดพลาดในการลบข้อมูล กรุณาลองใหม่อีกครั้ง')
          return
        }
        //ลบไฟล์ออกจาก Food_bk
        //จากที่อยู่ของไฟล์รูป ตัดให้เหลือไฟล์รูปเท่านั้น
        //ตัวอย่างที่อยู่ของไฟล์รูป https://your-supabase-url.supabase.co/storage/v1/object/public/food_bk/filename.jpg
        const fileName = food_image_url.split('/').pop() //ตัดเอาเฉพาะชื่อไฟล์ออกมา
        const { error: deleteFileError } = await supabase.storage.from('food_bk')
                                                                .remove([fileName])
                                                                
        if(deleteFileError) {
          alert('พบปัญหาในการลบไฟล์ข้อมูล กรุณาลองใหม่อีกครั้ง')
          return
        }
        //แสดงข้อมความแจ้งผู้ใช้
        alert('ข้อมูลการกินถูกลบเรียบร้อยแล้ว')
        //อัปเดตข้อมูลในตาราง
        setFoods(foods.filter(food => item.id !== Id)) //กรณีที่ลบข้อมูลสำเร็จ เราจะอัปเดตข้อมูลในตารางโดยการกรองเอาข้อมูลที่มี id ตรงกับ Id ที่ถูกลบออกไปจากตัวแปร foods แล้วเอาผลลัพธ์ที่ได้ไปอัปเดตตัวแปร foods ใหม่

    }
  }
    


  return (
    <>
      {/* ส่วนของรายละเอียดของหน้าแสดงข้อมูลการกินทั้งหมด */}
      <div className='w-3/5 mx-auto flex flex-col items-center shadow-lg
                      border border-gray-300 rounded p-10 mt-30'>
 
        {/* แสดงรูป logo */}
        <img src={logo} alt="logo" className='w-30' />
 
        {/* แสดงชื่อเว็บ */}
        <h1 className='text-2xl mt-5 font-bold text-blue-500'>
          Food Log App (การกินของฉัน)
        </h1>
        <h1 className='text-2xl mt-2 font-bold text-blue-500'>
          🍔🍟🌭ข้อมูลการกินทั้งหมด 🥙🌮🍱
        </h1>
 
        {/* ส่วนปุ่มเพิ่มข้อมูลอยู่ทางด้านขวา */}
        <div className='w-full mt-5 flex justify-end'>
          <Link to='/addfood' className='p-2 bg-green-500 text-white
                                         rounded hover:bg-green-600'>
            เพิ่มข้อมูลการกิน
          </Link>
        </div>
 
        {/* ส่วนของตารางแสดงข้อมูลที่ดึงมาจาก Supabase */}
        <div className='w-full mt-5'>
          <table className='w-full border border-gray-600 text-sm'>
            <thead className='bg-gray-100'>
              <tr>
                <th className='p-2 border border-gray-600'>รูป</th>
                <th className='p-2 border border-gray-600'>กินอะไร</th>
                <th className='p-2 border border-gray-600'>กินที่ไหน</th>
                <th className='p-2 border border-gray-600'>กินกับใคร</th>
                <th className='p-2 border border-gray-600'>กินไปเท่าไหร่</th>
                <th className='p-2 border border-gray-600'>ACTION</th>
              </tr>
            </thead>
            <tbody>
              {
                foods.map((item) => (
                  <tr key={item.id}>
                    <td className='p-2 border border-gray-600'>
                      <img src={item.food_image_url} alt="" className='w-20' mx-auto />
                     
                    </td>
                    <td className='p-2 border border-gray-600'>{item.food_name}</td>
                    <td className='p-2 border border-gray-600'>{item.food_where}</td>
                    <td className='p-2 border border-gray-600'>{item.food_person}</td>
                    <td className='p-2 border border-gray-600 text-right'>{item.food_pay}</td>
                    <td className='p-2 border border-gray-600 text-center'>
                      <Link to={`/editfood/${item.id}`} className='text-green-500 hover:underline'>
                        แก้ไข 
                      </Link>
                      {' '}|{' '}
                      <button   onClick={() => handlDeleteFoodClick(item.id, item.food_image_url)}
                                className='text-red-500 hover:text-red-700 cursor-pointer hover:underline'>
                        ลบ
                      </button>
                    </td>
                  </tr>
                ))
              }
 
            </tbody>            
          </table>
        </div>
        {/* ออกจากกการทำงาน คือ กลับไปหน้า Home */}
        <Link to={"/"} className='mt-10 text-blue-500 hover:text-blue-700'>
          ออกจากการทำงาน
        </Link>
      </div>
 
      {/* ส่วนของ Footer */}
      <FooterSAU />
    </>
  )
}